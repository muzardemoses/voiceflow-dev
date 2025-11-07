import React, { useState, useEffect, useRef } from "react";
import { View, Text, TouchableOpacity, Animated } from "react-native";
import { StatusBar } from "expo-status-bar";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import {
  useFonts,
  InstrumentSans_400Regular,
  InstrumentSans_600SemiBold,
} from "@expo-google-fonts/instrument-sans";
import { Mic, Square, X, Check } from "lucide-react-native";
import { useTheme } from "@/contexts/ThemeContext";

export default function VoiceCaptureScreen() {
  const insets = useSafeAreaInsets();
  const theme = useTheme();
  const router = useRouter();
  const [isRecording, setIsRecording] = useState(false);
  const [transcription, setTranscription] = useState("");
  const [recordingTime, setRecordingTime] = useState(0);
  const [isProcessing, setIsProcessing] = useState(false);
  const [detectedCategory, setDetectedCategory] = useState(null);

  // Animated values
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const waveformAnim = useRef(new Animated.Value(0)).current;

  const [fontsLoaded] = useFonts({
    InstrumentSans_400Regular,
    InstrumentSans_600SemiBold,
  });

  // Pulse animation for recording state
  useEffect(() => {
    if (isRecording) {
      const pulse = Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, {
            toValue: 1.2,
            duration: 1000,
            useNativeDriver: true,
          }),
          Animated.timing(pulseAnim, {
            toValue: 1,
            duration: 1000,
            useNativeDriver: true,
          }),
        ]),
      );
      pulse.start();

      // Waveform animation
      const waveform = Animated.loop(
        Animated.timing(waveformAnim, {
          toValue: 1,
          duration: 2000,
          useNativeDriver: false,
        }),
      );
      waveform.start();

      return () => {
        pulse.stop();
        waveform.stop();
      };
    } else {
      pulseAnim.setValue(1);
      waveformAnim.setValue(0);
    }
  }, [isRecording]);

  // Timer for recording duration
  useEffect(() => {
    let interval;
    if (isRecording) {
      interval = setInterval(() => {
        setRecordingTime((prev) => prev + 1);
      }, 1000);
    } else {
      setRecordingTime(0);
    }

    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isRecording]);

  if (!fontsLoaded) {
    return null;
  }

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  };

  const startRecording = () => {
    setIsRecording(true);
    setTranscription("");
    setDetectedCategory(null);

    // Simulate real-time transcription
    setTimeout(() => {
      setTranscription(
        "Review the quarterly budget report and prepare presentation for the board meeting...",
      );
    }, 2000);

    setTimeout(() => {
      setTranscription(
        "Review the quarterly budget report and prepare presentation for the board meeting next week. Also need to follow up with the marketing team about the campaign results.",
      );
    }, 4000);
  };

  const stopRecording = () => {
    setIsRecording(false);
    setIsProcessing(true);

    // Simulate AI processing
    setTimeout(() => {
      setDetectedCategory("task");
      setIsProcessing(false);
    }, 1500);
  };

  const saveEntry = async () => {
    try {
      // Send the transcription to the backend for AI analysis and saving
      const response = await fetch("/api/voice-entries/transcribe", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          transcription: transcription,
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to save entry");
      }

      const result = await response.json();
      console.log("Entry saved successfully:", result);

      // Navigate back to previous screen
      router.back();
    } catch (error) {
      console.error("Error saving entry:", error);
      // You could show an error message to the user here
      router.back();
    }
  };

  const discardEntry = () => {
    setTranscription("");
    setDetectedCategory(null);
    router.back();
  };

  const getCategoryInfo = (category) => {
    switch (category) {
      case "task":
        return { name: "Task", color: theme.colors.taskColor, icon: "✅" };
      case "reflection":
        return {
          name: "Reflection",
          color: theme.colors.reflectionColor,
          icon: "💭",
        };
      case "idea":
        return { name: "Idea", color: theme.colors.ideaColor, icon: "💡" };
      case "reminder":
        return {
          name: "Reminder",
          color: theme.colors.reminderColor,
          icon: "⏰",
        };
      default:
        return { name: "Entry", color: theme.colors.textSecondary, icon: "📝" };
    }
  };

  // Render waveform bars
  const renderWaveform = () => {
    const bars = Array.from({ length: 20 }, (_, i) => {
      const height = waveformAnim.interpolate({
        inputRange: [0, 1],
        outputRange: [4, Math.random() * 40 + 10],
      });

      return (
        <Animated.View
          key={i}
          style={{
            width: 3,
            height,
            backgroundColor: "rgba(255, 255, 255, 0.6)",
            borderRadius: 2,
            marginHorizontal: 2,
          }}
        />
      );
    });

    return (
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "center",
          height: 60,
          marginVertical: 20,
        }}
      >
        {bars}
      </View>
    );
  };

  return (
    <View style={{ flex: 1, backgroundColor: theme.colors.background }}>
      <StatusBar style={theme.colors.statusBarStyle} />

      {/* Header */}
      <View
        style={{
          paddingTop: insets.top + 21,
          paddingHorizontal: 26,
          paddingBottom: 21,
          flexDirection: "row",
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        <TouchableOpacity
          onPress={discardEntry}
          style={{
            width: 42,
            height: 42,
            borderRadius: 21,
            backgroundColor: theme.colors.inputBackground,
            justifyContent: "center",
            alignItems: "center",
          }}
        >
          <X size={20} color={theme.colors.textSecondary} />
        </TouchableOpacity>

        <Text
          style={{
            fontFamily: "InstrumentSans_600SemiBold",
            fontSize: 18,
            color: theme.colors.text,
          }}
        >
          VoiceFlow
        </Text>

        {detectedCategory && !isRecording && (
          <TouchableOpacity
            onPress={saveEntry}
            style={{
              width: 42,
              height: 42,
              borderRadius: 21,
              backgroundColor: theme.colors.primary,
              justifyContent: "center",
              alignItems: "center",
            }}
          >
            <Check size={20} color="white" />
          </TouchableOpacity>
        )}

        {(!detectedCategory || isRecording) && (
          <View style={{ width: 42, height: 42 }} />
        )}
      </View>

      {/* Main Content */}
      <View
        style={{
          flex: 1,
          justifyContent: "center",
          alignItems: "center",
          paddingHorizontal: 26,
        }}
      >
        {/* Status Text */}
        <Text
          style={{
            fontFamily: "InstrumentSans_400Regular",
            fontSize: 16,
            color: theme.colors.textSecondary,
            marginBottom: 8,
            textAlign: "center",
          }}
        >
          {isProcessing
            ? "Processing..."
            : isRecording
              ? "Listening..."
              : detectedCategory
                ? "Entry captured!"
                : "Tap to speak"}
        </Text>

        {/* Recording Timer */}
        {(isRecording || transcription) && (
          <Text
            style={{
              fontFamily: "InstrumentSans_600SemiBold",
              fontSize: 48,
              color: theme.colors.text,
              marginBottom: 20,
            }}
          >
            {formatTime(recordingTime)}
          </Text>
        )}

        {/* Microphone Button */}
        <TouchableOpacity
          onPress={isRecording ? stopRecording : startRecording}
          disabled={isProcessing}
          style={{
            marginBottom: 30,
          }}
        >
          <Animated.View
            style={{
              width: 120,
              height: 120,
              borderRadius: 60,
              backgroundColor: isRecording ? "#EF4444" : theme.colors.primary,
              justifyContent: "center",
              alignItems: "center",
              transform: [{ scale: pulseAnim }],
              opacity: isProcessing ? 0.6 : 1,
            }}
          >
            {isRecording ? (
              <Square size={36} color="white" />
            ) : (
              <Mic size={36} color="white" />
            )}
          </Animated.View>
        </TouchableOpacity>

        {/* Waveform */}
        {isRecording && renderWaveform()}

        {/* Transcription Display */}
        {transcription && (
          <View
            style={{
              backgroundColor: theme.colors.cardBackground,
              borderWidth: 1,
              borderColor: theme.colors.cardBorder,
              borderRadius: 16,
              padding: 20,
              marginTop: 20,
              width: "100%",
            }}
          >
            <Text
              style={{
                fontFamily: "InstrumentSans_400Regular",
                fontSize: 16,
                color: theme.colors.text,
                lineHeight: 24,
                textAlign: "center",
              }}
            >
              {transcription}
            </Text>
          </View>
        )}

        {/* Category Detection */}
        {detectedCategory && !isRecording && (
          <View
            style={{
              backgroundColor: theme.colors.cardBackground,
              borderWidth: 2,
              borderColor: getCategoryInfo(detectedCategory).color,
              borderRadius: 16,
              padding: 16,
              marginTop: 16,
              flexDirection: "row",
              alignItems: "center",
              width: "100%",
            }}
          >
            <Text style={{ fontSize: 24, marginRight: 12 }}>
              {getCategoryInfo(detectedCategory).icon}
            </Text>
            <View>
              <Text
                style={{
                  fontFamily: "InstrumentSans_600SemiBold",
                  fontSize: 16,
                  color: getCategoryInfo(detectedCategory).color,
                  marginBottom: 4,
                }}
              >
                Detected: {getCategoryInfo(detectedCategory).name}
              </Text>
              <Text
                style={{
                  fontFamily: "InstrumentSans_400Regular",
                  fontSize: 14,
                  color: theme.colors.textSecondary,
                }}
              >
                AI classified this as a{" "}
                {getCategoryInfo(detectedCategory).name.toLowerCase()}
              </Text>
            </View>
          </View>
        )}

        {/* Instructions */}
        {!isRecording && !transcription && (
          <Text
            style={{
              fontFamily: "InstrumentSans_400Regular",
              fontSize: 14,
              color: theme.colors.textTertiary,
              textAlign: "center",
              marginTop: 30,
              lineHeight: 20,
            }}
          >
            Speak naturally about tasks, ideas, thoughts, or reminders.{"\n"}
            AI will automatically categorize your entry.
          </Text>
        )}
      </View>
    </View>
  );
}
