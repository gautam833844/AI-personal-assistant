import React, { useState, useEffect, useRef, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  PanResponder,
  Alert,
} from 'react-native';
import Svg, { Path } from 'react-native-svg';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  ArrowLeft,
  RotateCcw,
  Trash2,
  Edit2,
  Eraser,
  Circle,
} from 'lucide-react-native';
import { RADIUS, SPACING } from '../constants/theme';
import { useTheme } from '../context/ThemeContext';

interface Point {
  x: number;
  y: number;
}

interface Stroke {
  points: Point[];
  color: string;
  width: number;
}

interface WhiteboardScreenProps {
  onBack: () => void;
}

const STORAGE_KEY = '@per_ai_whiteboard';

const STROKE_WIDTHS = [
  { id: 'thin', label: 'Thin', value: 2 },
  { id: 'medium', label: 'Med', value: 5 },
  { id: 'thick', label: 'Thick', value: 10 },
];

export const WhiteboardScreen: React.FC<WhiteboardScreenProps> = ({ onBack }) => {
  const { colors, isDark } = useTheme();

  const [strokes, setStrokes] = useState<Stroke[]>([]);
  const [currentStroke, setCurrentStroke] = useState<Stroke | null>(null);

  // Pen settings
  const defaultPenColor = isDark ? '#ffffff' : '#0f172a';
  const [selectedColor, setSelectedColor] = useState<string>(defaultPenColor);
  const [selectedWidth, setSelectedWidth] = useState<number>(5);
  const [isEraser, setIsEraser] = useState<boolean>(false);

  // Update default pen color when theme changes
  useEffect(() => {
    if (!isEraser && (selectedColor === '#ffffff' || selectedColor === '#0f172a')) {
      setSelectedColor(isDark ? '#ffffff' : '#0f172a');
    }
  }, [isDark]);

  // Load saved strokes on mount
  useEffect(() => {
    async function loadStrokes() {
      try {
        const saved = await AsyncStorage.getItem(STORAGE_KEY);
        if (saved) {
          const parsed = JSON.parse(saved) as Stroke[];
          if (Array.isArray(parsed)) {
            setStrokes(parsed);
          }
        }
      } catch (err) {
        console.warn('[Whiteboard] Failed to load strokes:', err);
      }
    }
    loadStrokes();
  }, []);

  // Save strokes to AsyncStorage
  const saveStrokes = async (newStrokes: Stroke[]) => {
    try {
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(newStrokes));
    } catch (err) {
      console.warn('[Whiteboard] Failed to save strokes:', err);
    }
  };

  // Convert points array to SVG path 'd' string
  const pointsToSvgPath = (points: Point[]): string => {
    if (!points || points.length === 0) return '';
    if (points.length === 1) {
      return `M ${points[0].x} ${points[0].y} L ${points[0].x + 0.1} ${points[0].y + 0.1}`;
    }

    let d = `M ${points[0].x} ${points[0].y}`;
    for (let i = 1; i < points.length; i++) {
      d += ` L ${points[i].x} ${points[i].y}`;
    }
    return d;
  };

  // Refs for tracking active drawing state in PanResponder
  const activeStrokeRef = useRef<Stroke | null>(null);
  const strokesRef = useRef<Stroke[]>(strokes);
  strokesRef.current = strokes;

  const effectiveColor = isEraser ? colors.card : selectedColor;
  const effectiveWidth = isEraser ? 22 : selectedWidth;

  const effectiveColorRef = useRef(effectiveColor);
  effectiveColorRef.current = effectiveColor;
  const effectiveWidthRef = useRef(effectiveWidth);
  effectiveWidthRef.current = effectiveWidth;

  const panResponder = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => true,
        onMoveShouldSetPanResponder: () => true,
        onPanResponderGrant: (evt) => {
          const { locationX, locationY } = evt.nativeEvent;
          const newStroke: Stroke = {
            points: [{ x: locationX, y: locationY }],
            color: effectiveColorRef.current,
            width: effectiveWidthRef.current,
          };
          activeStrokeRef.current = newStroke;
          setCurrentStroke({ ...newStroke });
        },
        onPanResponderMove: (evt) => {
          if (!activeStrokeRef.current) return;
          const { locationX, locationY } = evt.nativeEvent;
          activeStrokeRef.current.points.push({ x: locationX, y: locationY });
          setCurrentStroke({
            points: [...activeStrokeRef.current.points],
            color: activeStrokeRef.current.color,
            width: activeStrokeRef.current.width,
          });
        },
        onPanResponderRelease: () => {
          if (activeStrokeRef.current && activeStrokeRef.current.points.length > 0) {
            const updated = [...strokesRef.current, activeStrokeRef.current];
            setStrokes(updated);
            saveStrokes(updated);
          }
          activeStrokeRef.current = null;
          setCurrentStroke(null);
        },
        onPanResponderTerminate: () => {
          activeStrokeRef.current = null;
          setCurrentStroke(null);
        },
      }),
    []
  );

  const handleUndo = () => {
    if (strokes.length === 0) return;
    const updated = strokes.slice(0, -1);
    setStrokes(updated);
    saveStrokes(updated);
  };

  const handleClear = () => {
    Alert.alert(
      'Clear Whiteboard',
      'Are you sure you want to erase all drawings?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Clear All',
          style: 'destructive',
          onPress: () => {
            setStrokes([]);
            saveStrokes([]);
          },
        },
      ]
    );
  };

  const paletteColors = [
    defaultPenColor,
    '#ef4444', // Red
    '#3b82f6', // Blue
    '#22c55e', // Green
    '#eab308', // Yellow
    '#a855f7', // Purple
  ];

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
          <Text style={[styles.headerTitle, { color: colors.textPrimary }]}>
            Whiteboard
          </Text>
          <Text style={[styles.headerSubtitle, { color: colors.textSecondary }]}>
            Freehand sketches & diagrams
          </Text>
        </View>

        {/* Action Controls: Undo & Clear */}
        <View style={styles.actionRow}>
          <TouchableOpacity
            activeOpacity={0.7}
            style={[
              styles.iconBtn,
              { backgroundColor: colors.cardSubtle },
              strokes.length === 0 && styles.disabledBtn,
            ]}
            onPress={handleUndo}
            disabled={strokes.length === 0}
            accessibilityRole="button"
            accessibilityLabel="Undo last stroke"
          >
            <RotateCcw
              size={16}
              color={strokes.length > 0 ? colors.textPrimary : colors.textTertiary}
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
        style={[styles.canvasArea, { backgroundColor: colors.card }]}
        {...panResponder.panHandlers}
      >
        <Svg style={StyleSheet.absoluteFill}>
          {/* Committed strokes */}
          {strokes.map((stroke, index) => (
            <Path
              key={`stroke_${index}`}
              d={pointsToSvgPath(stroke.points)}
              stroke={stroke.color}
              strokeWidth={stroke.width}
              strokeLinecap="round"
              strokeLinejoin="round"
              fill="none"
            />
          ))}

          {/* Current active stroke */}
          {currentStroke && (
            <Path
              d={pointsToSvgPath(currentStroke.points)}
              stroke={currentStroke.color}
              strokeWidth={currentStroke.width}
              strokeLinecap="round"
              strokeLinejoin="round"
              fill="none"
            />
          )}
        </Svg>
      </View>

      {/* Bottom Floating Control Bar */}
      <View
        style={[
          styles.toolbar,
          {
            backgroundColor: colors.card,
            borderColor: colors.border,
          },
        ]}
      >
        {/* Pen vs Eraser mode toggle */}
        <View style={styles.toolModeGroup}>
          <TouchableOpacity
            activeOpacity={0.8}
            style={[
              styles.toolBtn,
              !isEraser && [styles.toolBtnActive, { backgroundColor: colors.textAccent }],
            ]}
            onPress={() => setIsEraser(false)}
          >
            <Edit2 size={16} color={!isEraser ? '#ffffff' : colors.textSecondary} />
          </TouchableOpacity>

          <TouchableOpacity
            activeOpacity={0.8}
            style={[
              styles.toolBtn,
              isEraser && [styles.toolBtnActive, { backgroundColor: colors.textAccent }],
            ]}
            onPress={() => setIsEraser(true)}
          >
            <Eraser size={16} color={isEraser ? '#ffffff' : colors.textSecondary} />
          </TouchableOpacity>
        </View>

        <View style={[styles.toolDivider, { backgroundColor: colors.border }]} />

        {/* Color Swatches */}
        {!isEraser && (
          <View style={styles.colorSwatchesRow}>
            {paletteColors.map((color) => {
              const isSelected = selectedColor === color;
              return (
                <TouchableOpacity
                  key={color}
                  activeOpacity={0.7}
                  style={[
                    styles.colorSwatch,
                    { backgroundColor: color },
                    isSelected && [
                      styles.colorSwatchSelected,
                      { borderColor: colors.textAccent },
                    ],
                  ]}
                  onPress={() => setSelectedColor(color)}
                />
              );
            })}
          </View>
        )}

        {/* Stroke Width Selector */}
        <View style={styles.widthGroup}>
          {STROKE_WIDTHS.map((w) => {
            const isSelected = selectedWidth === w.value;
            return (
              <TouchableOpacity
                key={w.id}
                activeOpacity={0.7}
                style={[
                  styles.widthBtn,
                  {
                    backgroundColor: isSelected
                      ? colors.cardSubtle
                      : 'transparent',
                    borderColor: isSelected ? colors.textAccent : 'transparent',
                  },
                ]}
                onPress={() => setSelectedWidth(w.value)}
              >
                <View
                  style={[
                    styles.widthIndicator,
                    {
                      width: w.value + 4,
                      height: w.value + 4,
                      backgroundColor: isSelected
                        ? colors.textAccent
                        : colors.textTertiary,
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
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.md,
    paddingBottom: SPACING.sm,
    borderBottomWidth: 1,
    gap: SPACING.md,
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
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '700',
  },
  headerSubtitle: {
    fontSize: 12,
  },
  actionRow: {
    flexDirection: 'row',
    gap: 8,
  },
  iconBtn: {
    width: 36,
    height: 36,
    borderRadius: RADIUS.md,
    justifyContent: 'center',
    alignItems: 'center',
  },
  disabledBtn: {
    opacity: 0.4,
  },
  canvasArea: {
    flex: 1,
  },
  toolbar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.sm + 2,
    borderTopWidth: 1,
    gap: SPACING.sm,
  },
  toolModeGroup: {
    flexDirection: 'row',
    gap: 6,
  },
  toolBtn: {
    width: 36,
    height: 36,
    borderRadius: RADIUS.md,
    justifyContent: 'center',
    alignItems: 'center',
  },
  toolBtnActive: {
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  toolDivider: {
    width: 1,
    height: 26,
  },
  colorSwatchesRow: {
    flexDirection: 'row',
    gap: 8,
    alignItems: 'center',
  },
  colorSwatch: {
    width: 24,
    height: 24,
    borderRadius: RADIUS.full,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  colorSwatchSelected: {
    transform: [{ scale: 1.2 }],
    borderWidth: 2.5,
  },
  widthGroup: {
    flexDirection: 'row',
    gap: 4,
    alignItems: 'center',
  },
  widthBtn: {
    width: 30,
    height: 30,
    borderRadius: RADIUS.sm,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
  },
  widthIndicator: {
    borderRadius: RADIUS.full,
  },
});
