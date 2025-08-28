// QuizQuestion.tsx
import React from "react";
import { View, Text, StyleSheet, TouchableOpacity, StyleProp, TextStyle, Image } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { Audio } from "expo-av";
import { QuizQuestionProps } from "./QuizTypes";

export default function QuizQuestion({
  question,
  questionNumber,
  selectedOptionIndex,
  isSubmitted,
  correctAnswer,
  onSelectOption,
}: QuizQuestionProps) {
  // State for audio playback
  const [sound, setSound] = React.useState<Audio.Sound | null>(null);
  const [isPlaying, setIsPlaying] = React.useState(false);
  const [isLoading, setIsLoading] = React.useState(false);

  // Clean up function for audio
  React.useEffect(() => {
    return sound
      ? () => {
          sound.unloadAsync();
        }
      : undefined;
  }, [sound]);

  // Function to play audio for audio-type questions
  const playSound = async (audioUrl: string) => {
    try {
      // Unload previous sound if exists
      if (sound) {
        await sound.unloadAsync();
      }
      
      setIsLoading(true);
      
      // Load the audio file
      const { sound: newSound } = await Audio.Sound.createAsync(
        { uri: audioUrl },
        { shouldPlay: true },
        onPlaybackStatusUpdate
      );
      
      setSound(newSound);
      setIsPlaying(true);
      setIsLoading(false);
    } catch (error) {
      console.error("Error playing audio:", error);
      setIsLoading(false);
    }
  };

  // Handle playback status updates
  const onPlaybackStatusUpdate = (status: any) => {
    if (status.isLoaded) {
      if (status.didJustFinish) {
        setIsPlaying(false);
      }
    }
  };

  // Handle stopping audio
  const stopSound = async () => {
    if (sound) {
      await sound.stopAsync();
      setIsPlaying(false);
    }
  };

  // Check for valid question data
  if (!question) {
    console.error("Invalid question data:", question);
    return null;
  }

  // Clean HTML from question text if present
  const cleanQuestionText = (question.question || "").replace(/<\/?[^>]+(>|$)/g, "");
  
  // Handle option selection
  const handleOptionSelect = (optionIndex: number) => {
    if (isSubmitted) return;
    onSelectOption(question.id, optionIndex);
  };

  // Render audio player for audio type questions
  const renderAudioPlayer = () => {
    if (question.type === 'audio' && question.files && question.files.length > 0) {
      const audioFile = question.files.find((file: any) => 
        file.mimeType && file.mimeType.startsWith('audio/')
      );
      
      if (audioFile && audioFile.url) {
        return (
          <View style={styles.audioContainer}>
            <Text style={styles.audioTitle}>{audioFile.title || 'Audio'}</Text>
            <TouchableOpacity
              onPress={() => isPlaying ? stopSound() : playSound(audioFile.url)}
              style={styles.audioButton}
              disabled={isLoading}
            >
              <Ionicons
                name={isPlaying ? "pause-circle" : "play-circle"}
                size={48}
                color="#006C45"
              />
              <Text style={styles.audioButtonText}>
                {isLoading ? "Loading..." : isPlaying ? "Stop Audio" : "Play Audio"}
              </Text>
            </TouchableOpacity>
          </View>
        );
      }
    }
    return null;
  };

  // Render description content (usually contains images)
  const renderDescription = () => {
    if (question.description) {
      // For simplicity, we're just showing a note that there's media content
      // In a real app, you would parse the HTML and render images
      return (
        <View style={styles.descriptionContainer}>
          <Text style={styles.descriptionText}>
            This question contains media content. Please refer to the original question.
          </Text>
        </View>
      );
    }
    return null;
  };

  const renderAnswerStatus = (optionIndex: number) => {
    if (!isSubmitted) return null;
    
    const isCorrect = optionIndex === correctAnswer;
    const isSelected = selectedOptionIndex === optionIndex;
    
    // Always show checkmark for correct answer
    if (isCorrect) {
      return (
        <View style={styles.statusIconContainer}>
          <Ionicons name="checkmark-circle" size={24} color="#4CAF50" />
        </View>
      );
    }
    
    // Show X for incorrect selected answers
    if (isSelected) {
      return (
        <View style={styles.statusIconContainer}>
          <Ionicons name="close-circle" size={24} color="#F44336" />
        </View>
      );
    }
    
    return null;
  };

  return (
    <View style={styles.container}>
      <Text style={styles.questionNumber}>ข้อที่ {questionNumber}</Text>
      <Text style={styles.questionText}>{cleanQuestionText}</Text>
      
      {/* Render description content if available */}
      {renderDescription()}
      
      {/* Render audio player if it's an audio question */}
      {renderAudioPlayer()}
      
      {/* Only render options if they exist */}
      {question.options && Array.isArray(question.options) && question.options.length > 0 && (
        <View style={styles.optionsContainer}>
          {question.options.map((option, index) => {
            // Clean HTML from option text if present
            const cleanOptionText = (option || "").replace(/<\/?[^>]+(>|$)/g, "");
            
            // Determine option styles based on selection state
            const isSelected = selectedOptionIndex === index;
            const isCorrect = isSubmitted && index === correctAnswer;
            const isIncorrect = isSubmitted && isSelected && index !== correctAnswer;
            
            // Create style arrays properly with TypeScript
            const optionContainerStyle: any = [styles.optionContainer];
            const optionTextStyle: any = [styles.optionText];
            
            if (isSelected) {
              optionContainerStyle.push(styles.selectedOption);
              optionTextStyle.push(styles.selectedOptionText);
            }
            
            if (isCorrect) {
              optionContainerStyle.push(styles.correctOption);
            }
            
            if (isIncorrect) {
              optionContainerStyle.push(styles.incorrectOption);
            }
            
            return (
              <TouchableOpacity
                key={index}
                style={optionContainerStyle}
                onPress={() => handleOptionSelect(index)}
                disabled={isSubmitted}
              >
                <View style={styles.optionContent}>
                  <View style={styles.optionLabelContainer}>
                    <Text style={styles.optionLabel}>
                      {String.fromCharCode(65 + index)}
                    </Text>
                  </View>
                  <Text style={optionTextStyle}>{cleanOptionText}</Text>
                </View>
                {renderAnswerStatus(index)}
              </TouchableOpacity>
            );
          })}
        </View>
      )}
      
      {/* Explanation text (only shown after submission) */}
      {isSubmitted && question.explanation && (
        <View style={styles.explanationContainer}>
          <Text style={styles.explanationTitle}>คำอธิบาย</Text>
          <Text style={styles.explanationText}>
            {question.explanation.replace(/<\/?[^>]+(>|$)/g, "")}
          </Text>
        </View>
      )}
    </View>
  );
}

// Define base styles
const baseOptionContainer = {
  flexDirection: "row" as "row",
  alignItems: "center" as "center",
  justifyContent: "space-between" as "space-between",
  padding: 12,
  borderWidth: 1,
  borderColor: "#e0e0e0",
  borderRadius: 8,
  marginBottom: 8,
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: "white",
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  questionNumber: {
    fontSize: 14,
    fontWeight: "bold",
    color: "#006C45",
    marginBottom: 8,
  },
  questionText: {
    fontSize: 16,
    color: "#333",
    marginBottom: 16,
    lineHeight: 24,
  },
  // Description styles
  descriptionContainer: {
    marginBottom: 16,
    padding: 10,
    backgroundColor: "#f5f5f5",
    borderRadius: 8,
    borderLeftWidth: 3,
    borderLeftColor: "#757575",
  },
  descriptionText: {
    fontSize: 14,
    color: "#555",
    fontStyle: "italic",
  },
  // Audio player styles
  audioContainer: {
    marginBottom: 16,
    padding: 12,
    backgroundColor: "#e8f5e9",
    borderRadius: 8,
    borderLeftWidth: 3,
    borderLeftColor: "#006C45",
    alignItems: "center",
  },
  audioTitle: {
    fontSize: 14,
    fontWeight: "bold",
    marginBottom: 8,
    color: "#333",
  },
  audioButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    padding: 10,
  },
  audioButtonText: {
    marginLeft: 8,
    fontSize: 16,
    color: "#006C45",
    fontWeight: "500",
  },
  // Option styles
  optionsContainer: {
    marginBottom: 8,
  },
  optionContainer: baseOptionContainer,
  optionContent: {
    flex: 1,
    flexDirection: "row" as "row",
    alignItems: "center" as "center",
  },
  optionLabelContainer: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: "#f0f0f0",
    alignItems: "center" as "center",
    justifyContent: "center" as "center",
    marginRight: 12,
  },
  optionLabel: {
    fontSize: 14,
    fontWeight: "bold",
    color: "#555",
  },
  optionText: {
    flex: 1,
    fontSize: 15,
    color: "#333",
  },
  selectedOption: {
    borderColor: "#006C45",
    backgroundColor: "#EDF7F2",
  },
  selectedOptionText: {
    color: "#006C45",
    fontWeight: "500",
  },
  correctOption: {
    borderColor: "#4CAF50",
    backgroundColor: "#E8F5E9",
  },
  incorrectOption: {
    borderColor: "#F44336",
    backgroundColor: "#FFEBEE",
  },
  statusIconContainer: {
    marginLeft: 8,
  },
  explanationContainer: {
    marginTop: 16,
    padding: 12,
    backgroundColor: "#F9FBE7",
    borderRadius: 8,
    borderLeftWidth: 3,
    borderLeftColor: "#FBC02D",
  },
  explanationTitle: {
    fontSize: 14,
    fontWeight: "bold",
    color: "#5D4037",
    marginBottom: 4,
  },
  explanationText: {
    fontSize: 14,
    color: "#5D4037",
    lineHeight: 20,
  },
});