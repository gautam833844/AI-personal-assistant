import React, { useState, useEffect, useRef, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  PanResponder,
  Alert,
  LayoutChangeEvent,
} from 'react-native';
import Svg, { Path, Line, Circle } from 'react-native-svg';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  ArrowLeft,
  RotateCcw,
  RotateCw,
  Trash2,
  Edit2,
  Eraser,
  Grid3x3,
} from 'lucide-react-native';
import { RADIUS, SPACING } from '../constants/theme';
import { useTheme } from '../context/ThemeContext';
import {
  WhiteboardStroke,
  loadWhiteboardStrokes,
  saveWhiteboardStrokes,
} from '../services/storageService';

interface Point {
  x: number;
  y: number;
}

interface WhiteboardScreenProps {
  onBack: () => void;
}

type CanvasBgMode = 'grid' | 'dots' | 'blank';

const STROKE_WIDTHS = [
  { id: 'thin', label: 'Thin', pen: 2.5, eraser: 14, dotSize: 5 },
  { id: 'medium', label: 'Med', pen: 5.5, eraser: 24, dotSize: 9 },
  { id: 'thick', label: 'Thick', pen: 11, eraser: 38, dotSize: 13 },
];

const ACCENT_COLORS = [
  { id: 'auto', value: 'auto', label: 'Adaptive Ink' },
  { id: 'red', value: '#ef4444', label: 'Red' },
  { id: 'blue', value: '#3b82f6', label: 'Blue' },
  { id: 'green', value: '#22c55e', label: 'Green' },
  { id: 'amber', value: '#f59e0b', label: 'Amber' },
  { id: 'purple', value: '#a855f7', label: 'Purple' },
  { id: 'teal', value: '#14b8a6', label: 'Teal' },
];

/**
 * Converts a sequence of touch points into a smooth SVG path using midpoint quadratic Bezier curves.
 */
function pointsToSvgPath(points: Point[]): string {
  if (!points || points.length === 0) return '';
  if (points.length === 1) {
    const p = points[0];
    return `M ${p.x.toFixed(1)} ${p.y.toFixed(1)} L ${(p.x + 0.2).toFixed(1)} ${(p.y + 0.2).toFixed(1)}`;
  }
  if (points.length === 2) {
    return `M ${points[0].x.toFixed(1)} ${points[0].y.toFixed(1)} L ${points[1].x.toFixed(1)} ${points[1].y.toFixed(1)}`;
  }

  let d = `M ${points[0].x.toFixed(1)} ${points[0].y.toFixed(1)}`;
  for (let i = 1; i < points.length - 1; i++) {
    const midX = (points[i].x + points[i + 1].x) / 2;
    const midY = (points[i].y + points[i + 1].y) / 2;
    d += ` Q ${points[i].x.toFixed(1)} ${points[i].y.toFixed(1)} ${midX.toFixed(1)} ${midY.toFixed(1)}`;
  }
  const last = points[points.length - 1];
  d += ` L ${last.x.toFixed(1)} ${last.y.toFixed(1)}`;
  return d;
}

/**
 * Shortest distance squared from point (px, py) to segment (ax, ay)-(bx, by).
 */
function distToSegmentSq(
  px: number,
  py: number,
  ax: number,
  ay: number,
  bx: number,
  by: number
): number {
  const dx = bx - ax;
  const dy = by - ay;
  const lenSq = dx * dx + dy * dy;
  if (lenSq === 0) {
    return (px - ax) * (px - ax) + (py - ay) * (py - ay);
  }
  const t = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / lenSq));
  const projX = ax + t * dx;
  const projY = ay + t * dy;
  return (px - projX) * (px - projX) + (py - projY) * (py - projY);
}

function doesPointHitStroke(px: number, py: number, stroke: WhiteboardStroke, eraserRadius: number): boolean {
  const threshold = eraserRadius + stroke.width / 2;
  const thresholdSq = threshold * threshold;
  const pts = stroke.points;
  if (!pts || pts.length === 0) return false;
  if (pts.length === 1) {
    const dx = px - pts[0].x;
    const dy = py - pts[0].y;
    return dx * dx + dy * dy <= thresholdSq;
  }
  for (let i = 0; i < pts.length - 1; i++) {
    if (distToSegmentSq(px, py, pts[i].x, pts[i].y, pts[i + 1].x, pts[i + 1].y) <= thresholdSq) {
      return true;
    }
  }
  return false;
}

export const WhiteboardScreen: React.FC<WhiteboardScreenProps> = ({ onBack }) => {
  const { colors, isDark } = useTheme();
  const insets = useSafeAreaInsets();

  const [strokes, setStrokes] = useState<WhiteboardStroke[]>([]);
  const [undoStack, setUndoStack] = useState<WhiteboardStroke[][]>([]);
  const [redoStack, setRedoStack] = useState<WhiteboardStroke[][]>([]);
  const [currentStroke, setCurrentStroke] = useState<WhiteboardStroke | null>(null);
  const [eraserCursor, setEraserCursor] = useState<Point | null>(null);
  const [bgMode, setBgMode] = useState<CanvasBgMode>('grid');
  const [canvasSize, setCanvasSize] = useState({ width: 400, height: 600 });

  // Pen & Eraser controls
  const [selectedColor, setSelectedColor] = useState<string>('auto');
  const [selectedWidthId, setSelectedWidthId] = useState<string>('medium');
  const [isEraser, setIsEraser] = useState<boolean>(false);

  const widthConfig = STROKE_WIDTHS.find((w) => w.id === selectedWidthId) || STROKE_WIDTHS[1];

  // Load saved strokes on mount
  useEffect(() => {
    loadWhiteboardStrokes().then((loaded) => {
      if (Array.isArray(loaded)) {
        setStrokes(loaded);
      }
    });
  }, []);

  // Resolve ink color dynamically so black/white auto strokes invert cleanly across Dark/Light mode
  const resolveStrokeColor = (rawColor: string): string => {
    if (rawColor === 'auto' || rawColor === '#0f172a' || rawColor === '#ffffff') {
      return isDark ? '#f8fafc' : '#0f172a';
    }
    return rawColor;
  };

  // Refs to prevent stale closures inside PanResponder and avoid Android SVG child coordinate bugs
  const canvasRef = useRef<any>(null);
  const canvasOriginRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const canvasSizeRef = useRef(canvasSize);
  canvasSizeRef.current = canvasSize;

  const strokesRef = useRef<WhiteboardStroke[]>(strokes);
  strokesRef.current = strokes;

  const activeStrokeRef = useRef<WhiteboardStroke | null>(null);
  const eraseSnapshotRef = useRef<WhiteboardStroke[] | null>(null);
  const erasedAnyRef = useRef<boolean>(false);

  const isEraserRef = useRef(isEraser);
  isEraserRef.current = isEraser;
  const selectedColorRef = useRef(selectedColor);
  selectedColorRef.current = selectedColor;
  const widthConfigRef = useRef(widthConfig);
  widthConfigRef.current = widthConfig;

  const updateCanvasOrigin = (onDone?: () => void) => {
    if (canvasRef.current && typeof canvasRef.current.measureInWindow === 'function') {
      canvasRef.current.measureInWindow((x: number, y: number) => {
        if (typeof x === 'number' && typeof y === 'number' && !isNaN(x) && !isNaN(y)) {
          canvasOriginRef.current = { x, y };
        }
        onDone?.();
      });
    } else {
      onDone?.();
    }
  };

  const getRelativePoint = (pageX: number, pageY: number, locationX: number, locationY: number): Point => {
    const { width, height } = canvasSizeRef.current;
    // Prefer measureInWindow-offset pageX/pageY so Android nested SVG targets never skew coordinates
    const hasOrigin = canvasOriginRef.current.x !== 0 || canvasOriginRef.current.y !== 0;
    const rawX = hasOrigin ? pageX - canvasOriginRef.current.x : locationX;
    const rawY = hasOrigin ? pageY - canvasOriginRef.current.y : locationY;
    return {
      x: Math.max(0, Math.min(width, rawX)),
      y: Math.max(0, Math.min(height, rawY)),
    };
  };

  const eraseAtPoint = (pt: Point) => {
    const radius = widthConfigRef.current.eraser;
    const current = strokesRef.current;
    const remaining = current.filter((s) => !doesPointHitStroke(pt.x, pt.y, s, radius));
    if (remaining.length !== current.length) {
      if (!eraseSnapshotRef.current) {
        eraseSnapshotRef.current = current;
      }
      erasedAnyRef.current = true;
      strokesRef.current = remaining;
      setStrokes(remaining);
    }
  };

  const panResponder = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => true,
        onMoveShouldSetPanResponder: () => true,
        onPanResponderGrant: (evt) => {
          const { pageX, pageY, locationX, locationY } = evt.nativeEvent;
          const pt = getRelativePoint(pageX, pageY, locationX, locationY);
          // Refresh origin asynchronously in case screen layout shifted
          updateCanvasOrigin();

          if (isEraserRef.current) {
            eraseSnapshotRef.current = strokesRef.current;
            erasedAnyRef.current = false;
            setEraserCursor(pt);
            eraseAtPoint(pt);
          } else {
            const newStroke: WhiteboardStroke = {
              points: [pt],
              color: selectedColorRef.current,
              width: widthConfigRef.current.pen,
            };
            activeStrokeRef.current = newStroke;
            setCurrentStroke({ ...newStroke });
          }
        },
        onPanResponderMove: (evt) => {
          const { pageX, pageY, locationX, locationY } = evt.nativeEvent;
          const pt = getRelativePoint(pageX, pageY, locationX, locationY);

          if (isEraserRef.current) {
            setEraserCursor(pt);
            eraseAtPoint(pt);
            return;
          }

          if (!activeStrokeRef.current) return;
          const pts = activeStrokeRef.current.points;
          const prev = pts[pts.length - 1];
          const dx = pt.x - prev.x;
          const dy = pt.y - prev.y;
          // Ignore micro-jitter (< 2.2px) to keep curves crisp and compact
          if (dx * dx + dy * dy < 5) return;

          pts.push(pt);
          setCurrentStroke({
            points: [...pts],
            color: activeStrokeRef.current.color,
            width: activeStrokeRef.current.width,
          });
        },
        onPanResponderRelease: () => {
          if (isEraserRef.current) {
            setEraserCursor(null);
            if (erasedAnyRef.current && eraseSnapshotRef.current) {
              const snapshot = eraseSnapshotRef.current;
              setUndoStack((prev) => [...prev.slice(-29), snapshot]);
              setRedoStack([]);
              saveWhiteboardStrokes(strokesRef.current);
            }
            eraseSnapshotRef.current = null;
            erasedAnyRef.current = false;
            return;
          }

          if (activeStrokeRef.current && activeStrokeRef.current.points.length > 0) {
            const prevSnapshot = strokesRef.current;
            const updated = [...prevSnapshot, activeStrokeRef.current];
            setUndoStack((prev) => [...prev.slice(-29), prevSnapshot]);
            setRedoStack([]);
            setStrokes(updated);
            saveWhiteboardStrokes(updated);
          }
          activeStrokeRef.current = null;
          setCurrentStroke(null);
        },
        onPanResponderTerminate: () => {
          activeStrokeRef.current = null;
          eraseSnapshotRef.current = null;
          erasedAnyRef.current = false;
          setEraserCursor(null);
          setCurrentStroke(null);
        },
      }),
    []
  );

  const handleUndo = () => {
    if (undoStack.length === 0) return;
    const previousState = undoStack[undoStack.length - 1];
    setRedoStack((prev) => [...prev.slice(-29), strokes]);
    setUndoStack((prev) => prev.slice(0, -1));
    setStrokes(previousState);
    saveWhiteboardStrokes(previousState);
  };

  const handleRedo = () => {
    if (redoStack.length === 0) return;
    const nextState = redoStack[redoStack.length - 1];
    setUndoStack((prev) => [...prev.slice(-29), strokes]);
    setRedoStack((prev) => prev.slice(0, -1));
    setStrokes(nextState);
    saveWhiteboardStrokes(nextState);
  };

  const handleClear = () => {
    if (strokes.length === 0) return;
    Alert.alert(
      'Clear Whiteboard',
      'Erase all drawings on the canvas? (You can still Undo afterwards)',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Clear All',
          style: 'destructive',
          onPress: () => {
            setUndoStack((prev) => [...prev.slice(-29), strokes]);
            setRedoStack([]);
            setStrokes([]);
            saveWhiteboardStrokes([]);
          },
        },
      ]
    );
  };

  const cycleBgMode = () => {
    setBgMode((prev) => (prev === 'grid' ? 'dots' : prev === 'dots' ? 'blank' : 'grid'));
  };

  const handleCanvasLayout = (e: LayoutChangeEvent) => {
    const { width, height } = e.nativeEvent.layout;
    if (width > 0 && height > 0) {
      setCanvasSize({ width, height });
    }
    setTimeout(() => updateCanvasOrigin(), 50);
  };

  const backgroundElements = useMemo(() => {
    if (bgMode === 'blank') return null;
    const step = 28;
    const verticals: number[] = [];
    const horizontals: number[] = [];
    for (let x = step; x < canvasSize.width; x += step) verticals.push(x);
    for (let y = step; y < canvasSize.height; y += step) horizontals.push(y);

    if (bgMode === 'dots') {
      const dotColor = isDark ? 'rgba(148, 163, 184, 0.25)' : 'rgba(100, 116, 139, 0.28)';
      return (
        <>
          {verticals.map((x) =>
            horizontals.map((y) => (
              <Circle key={`d_${x}_${y}`} cx={x} cy={y} r={1.2} fill={dotColor} />
            ))
          )}
        </>
      );
    }

    const lineColor = isDark ? 'rgba(148, 163, 184, 0.12)' : 'rgba(148, 163, 184, 0.22)';
    return (
      <>
        {verticals.map((x) => (
          <Line
            key={`gv_${x}`}
            x1={x}
            y1={0}
            x2={x}
            y2={canvasSize.height}
            stroke={lineColor}
            strokeWidth={1}
          />
        ))}
        {horizontals.map((y) => (
          <Line
            key={`gh_${y}`}
            x1={0}
            y1={y}
            x2={canvasSize.width}
            y2={y}
            stroke={lineColor}
            strokeWidth={1}
          />
        ))}
      </>
    );
  }, [bgMode, canvasSize, isDark]);

  // Memoize committed paths separately from active stroke so moving finger stays silky smooth
  const renderedCommittedStrokes = useMemo(
    () =>
      strokes.map((stroke, index) => (
        <Path
          key={`stroke_${index}_${stroke.points.length}`}
          d={pointsToSvgPath(stroke.points)}
          stroke={resolveStrokeColor(stroke.color)}
          strokeWidth={stroke.width}
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
        />
      )),
    [strokes, isDark]
  );

  return (
    <View style={[styles.container, { backgroundColor: colors.bgApp }]}>
      {/* Top Header */}
      <View
        style={[
          styles.header,
          { backgroundColor: colors.card, borderBottomColor: colors.border },
        ]}
      >
        <TouchableOpacity
          activeOpacity={0.7}
          style={[styles.backBtn, { backgroundColor: colors.cardSubtle }]}
          onPress={onBack}
          accessibilityRole="button"
          accessibilityLabel="Back"
        >
          <ArrowLeft size={18} color={colors.textPrimary} />
        </TouchableOpacity>

        <View style={styles.titleWrap}>
          <Text style={[styles.headerTitle, { color: colors.textPrimary }]} numberOfLines={1}>
            Whiteboard
          </Text>
          <Text style={[styles.headerSubtitle, { color: colors.textSecondary }]} numberOfLines={1}>
            {strokes.length} {strokes.length === 1 ? 'stroke' : 'strokes'} · Auto-saved
          </Text>
        </View>

        {/* Action Controls: Background Mode, Undo, Redo & Clear */}
        <View style={styles.actionRow}>
          <TouchableOpacity
            activeOpacity={0.7}
            style={[
              styles.iconBtn,
              {
                backgroundColor: bgMode !== 'blank' ? colors.accentSoft : colors.cardSubtle,
              },
            ]}
            onPress={cycleBgMode}
            accessibilityRole="button"
            accessibilityLabel="Cycle canvas background"
          >
            <Grid3x3
              size={16}
              color={bgMode !== 'blank' ? colors.textAccent : colors.textSecondary}
            />
          </TouchableOpacity>

          <TouchableOpacity
            activeOpacity={0.7}
            style={[
              styles.iconBtn,
              { backgroundColor: colors.cardSubtle },
              undoStack.length === 0 && styles.disabledBtn,
            ]}
            onPress={handleUndo}
            disabled={undoStack.length === 0}
            accessibilityRole="button"
            accessibilityLabel="Undo"
          >
            <RotateCcw
              size={16}
              color={undoStack.length > 0 ? colors.textPrimary : colors.textTertiary}
            />
          </TouchableOpacity>

          <TouchableOpacity
            activeOpacity={0.7}
            style={[
              styles.iconBtn,
              { backgroundColor: colors.cardSubtle },
              redoStack.length === 0 && styles.disabledBtn,
            ]}
            onPress={handleRedo}
            disabled={redoStack.length === 0}
            accessibilityRole="button"
            accessibilityLabel="Redo"
          >
            <RotateCw
              size={16}
              color={redoStack.length > 0 ? colors.textPrimary : colors.textTertiary}
            />
          </TouchableOpacity>

          <TouchableOpacity
            activeOpacity={0.7}
            style={[
              styles.iconBtn,
              { backgroundColor: colors.cardSubtle },
              strokes.length === 0 && styles.disabledBtn,
            ]}
            onPress={handleClear}
            disabled={strokes.length === 0}
            accessibilityRole="button"
            accessibilityLabel="Clear canvas"
          >
            <Trash2
              size={16}
              color={strokes.length > 0 ? '#ef4444' : colors.textTertiary}
            />
          </TouchableOpacity>
        </View>
      </View>

      {/* Drawing Canvas Area */}
      <View
        ref={canvasRef}
        style={[styles.canvasArea, { backgroundColor: colors.card }]}
        onLayout={handleCanvasLayout}
        {...panResponder.panHandlers}
      >
        {/* Background layer (pointerEvents="none" prevents Android coordinate drift) */}
        <Svg pointerEvents="none" style={StyleSheet.absoluteFill}>
          {backgroundElements}
        </Svg>

        {/* Drawing layer */}
        <Svg pointerEvents="none" style={StyleSheet.absoluteFill}>
          {renderedCommittedStrokes}

          {currentStroke && (
            <Path
              d={pointsToSvgPath(currentStroke.points)}
              stroke={resolveStrokeColor(currentStroke.color)}
              strokeWidth={currentStroke.width}
              strokeLinecap="round"
              strokeLinejoin="round"
              fill="none"
            />
          )}

          {/* Eraser feedback ring while dragging */}
          {eraserCursor && (
            <Circle
              cx={eraserCursor.x}
              cy={eraserCursor.y}
              r={widthConfig.eraser}
              stroke="#ef4444"
              strokeWidth={1.5}
              strokeDasharray="4,4"
              fill="rgba(239, 68, 68, 0.08)"
            />
          )}
        </Svg>

        {/* Subtle empty state hint */}
        {strokes.length === 0 && !currentStroke && (
          <View pointerEvents="none" style={styles.emptyOverlay}>
            <Text style={[styles.emptyHintText, { color: colors.textTertiary }]}>
              Draw anywhere · Sketches auto-save offline
            </Text>
          </View>
        )}
      </View>

      {/* Bottom 2-Row Responsive Control Bar */}
      <View
        style={[
          styles.toolbar,
          {
            backgroundColor: colors.card,
            borderTopColor: colors.border,
            paddingBottom: Math.max(insets.bottom, SPACING.sm + 4),
          },
        ]}
      >
        {/* Row 1: Mode Toggle + Width Controls + BG label */}
        <View style={styles.toolbarRow}>
          <View style={styles.toolModeGroup}>
            <TouchableOpacity
              activeOpacity={0.8}
              style={[
                styles.toolModeBtn,
                { backgroundColor: !isEraser ? colors.textAccent : colors.cardSubtle },
              ]}
              onPress={() => setIsEraser(false)}
            >
              <Edit2 size={14} color={!isEraser ? '#ffffff' : colors.textSecondary} />
              <Text
                style={[
                  styles.toolModeText,
                  { color: !isEraser ? '#ffffff' : colors.textSecondary },
                ]}
              >
                Pen
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              activeOpacity={0.8}
              style={[
                styles.toolModeBtn,
                { backgroundColor: isEraser ? '#ef4444' : colors.cardSubtle },
              ]}
              onPress={() => setIsEraser(true)}
            >
              <Eraser size={14} color={isEraser ? '#ffffff' : colors.textSecondary} />
              <Text
                style={[
                  styles.toolModeText,
                  { color: isEraser ? '#ffffff' : colors.textSecondary },
                ]}
              >
                Erase
              </Text>
            </TouchableOpacity>
          </View>

          <View style={styles.widthGroup}>
            {STROKE_WIDTHS.map((w) => {
              const isSelected = selectedWidthId === w.id;
              return (
                <TouchableOpacity
                  key={w.id}
                  activeOpacity={0.7}
                  style={[
                    styles.widthBtn,
                    {
                      backgroundColor: isSelected ? colors.accentSoft : colors.cardSubtle,
                      borderColor: isSelected ? colors.textAccent : colors.border,
                    },
                  ]}
                  onPress={() => setSelectedWidthId(w.id)}
                  accessibilityLabel={`${w.label} stroke size`}
                >
                  <View
                    style={[
                      styles.widthIndicator,
                      {
                        width: w.dotSize,
                        height: w.dotSize,
                        backgroundColor: isSelected
                          ? isEraser
                            ? '#ef4444'
                            : colors.textAccent
                          : colors.textTertiary,
                      },
                    ]}
                  />
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        {/* Row 2: Color Swatches (always fits comfortably on 360px phones) */}
        <View style={styles.colorRow}>
          {ACCENT_COLORS.map((item) => {
            const displayHex =
              item.value === 'auto' ? (isDark ? '#f8fafc' : '#0f172a') : item.value;
            const isSelected = !isEraser && selectedColor === item.value;
            return (
              <TouchableOpacity
                key={item.id}
                activeOpacity={0.75}
                style={[
                  styles.colorSwatchOuter,
                  isSelected && { borderColor: colors.textAccent, borderWidth: 2 },
                ]}
                onPress={() => {
                  setIsEraser(false);
                  setSelectedColor(item.value);
                }}
                accessibilityLabel={`Select ${item.label} color`}
              >
                <View
                  style={[
                    styles.colorSwatchInner,
                    {
                      backgroundColor: displayHex,
                      borderColor: colors.border,
                      borderWidth: item.value === 'auto' ? 1 : 0,
                    },
                  ]}
                />
              </TouchableOpacity>
            );
          })}
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SPACING.md,
    paddingTop: SPACING.sm + 2,
    paddingBottom: SPACING.sm,
    borderBottomWidth: 1,
    gap: SPACING.sm,
  },
  backBtn: {
    width: 36,
    height: 36,
    borderRadius: RADIUS.full,
    justifyContent: 'center',
    alignItems: 'center',
  },
  titleWrap: {
    flex: 1,
    minWidth: 80,
  },
  headerTitle: {
    fontSize: 17,
    fontWeight: '700',
  },
  headerSubtitle: {
    fontSize: 11,
  },
  actionRow: {
    flexDirection: 'row',
    gap: 6,
  },
  iconBtn: {
    width: 34,
    height: 34,
    borderRadius: RADIUS.md,
    justifyContent: 'center',
    alignItems: 'center',
  },
  disabledBtn: {
    opacity: 0.4,
  },
  canvasArea: {
    flex: 1,
    overflow: 'hidden',
  },
  emptyOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: SPACING.xl,
  },
  emptyHintText: {
    fontSize: 13,
    fontWeight: '500',
    opacity: 0.65,
  },
  toolbar: {
    borderTopWidth: 1,
    paddingHorizontal: SPACING.md,
    paddingTop: SPACING.sm + 2,
    gap: SPACING.sm,
  },
  toolbarRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: SPACING.sm,
  },
  toolModeGroup: {
    flexDirection: 'row',
    gap: 8,
  },
  toolModeBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: RADIUS.full,
  },
  toolModeText: {
    fontSize: 12.5,
    fontWeight: '700',
  },
  widthGroup: {
    flexDirection: 'row',
    gap: 6,
    alignItems: 'center',
  },
  widthBtn: {
    width: 32,
    height: 32,
    borderRadius: RADIUS.md,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
  },
  widthIndicator: {
    borderRadius: RADIUS.full,
  },
  colorRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    paddingVertical: 2,
  },
  colorSwatchOuter: {
    width: 32,
    height: 32,
    borderRadius: RADIUS.full,
    justifyContent: 'center',
    alignItems: 'center',
  },
  colorSwatchInner: {
    width: 24,
    height: 24,
    borderRadius: RADIUS.full,
  },
});
