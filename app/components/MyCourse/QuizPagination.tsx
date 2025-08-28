// QuizPagination.tsx
import React from "react";
import { View, Text, StyleSheet, TouchableOpacity } from "react-native";
import { Ionicons } from "@expo/vector-icons";

interface QuizPaginationProps {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
}

const QuizPagination: React.FC<QuizPaginationProps> = ({
  currentPage,
  totalPages,
  onPageChange,
}) => {
  const goToPrevPage = () => {
    if (currentPage > 1) {
      onPageChange(currentPage - 1);
    }
  };

  const goToNextPage = () => {
    if (currentPage < totalPages) {
      onPageChange(currentPage + 1);
    }
  };

  // Generate array of page numbers to display
  const renderPageNumbers = () => {
    const pageNumbers = [];
    const maxPageButtons = 5; // Show at most 5 page buttons
    
    if (totalPages <= maxPageButtons) {
      // If we have few pages, show all of them
      for (let i = 1; i <= totalPages; i++) {
        pageNumbers.push(i);
      }
    } else {
      // Otherwise show a subset with current page in the middle when possible
      let startPage = Math.max(1, currentPage - Math.floor(maxPageButtons / 2));
      let endPage = Math.min(totalPages, startPage + maxPageButtons - 1);
      
      // Adjust start if we're near the end
      if (endPage === totalPages) {
        startPage = Math.max(1, endPage - maxPageButtons + 1);
      }
      
      for (let i = startPage; i <= endPage; i++) {
        pageNumbers.push(i);
      }
      
      // Add dots if needed
      if (startPage > 1) {
        pageNumbers.unshift(-1); // -1 represents '...'
      }
      
      if (endPage < totalPages) {
        pageNumbers.push(-2); // -2 represents '...' at the end
      }
    }
    
    return pageNumbers;
  };

  if (totalPages <= 1) {
    return null; // Don't show pagination for a single page
  }

  return (
    <View style={styles.paginationContainer}>
      <TouchableOpacity 
        onPress={goToPrevPage} 
        disabled={currentPage === 1}
        style={[styles.navButton, currentPage === 1 && styles.disabledButton]}
      >
        <Ionicons name="chevron-back" size={20} color={currentPage === 1 ? "#aaa" : "#006C45"} />
      </TouchableOpacity>
      
      <View style={styles.pageNumbersContainer}>
        {renderPageNumbers().map((pageNum, index) => {
          if (pageNum < 0) {
            // Render ellipsis
            return (
              <View key={`dots-${index}`} style={styles.dotsContainer}>
                <Text style={styles.dotsText}>...</Text>
              </View>
            );
          }
          
          return (
            <TouchableOpacity
              key={pageNum}
              style={[
                styles.pageButton,
                currentPage === pageNum && styles.currentPageButton
              ]}
              onPress={() => onPageChange(pageNum)}
            >
              <Text
                style={[
                  styles.pageButtonText,
                  currentPage === pageNum && styles.currentPageButtonText
                ]}
              >
                {pageNum}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>
      
      <TouchableOpacity 
        onPress={goToNextPage} 
        disabled={currentPage === totalPages}
        style={[styles.navButton, currentPage === totalPages && styles.disabledButton]}
      >
        <Ionicons name="chevron-forward" size={20} color={currentPage === totalPages ? "#aaa" : "#006C45"} />
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  paginationContainer: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    paddingVertical: 16,
    backgroundColor: "white",
    borderRadius: 8,
    marginBottom: 16,
  },
  navButton: {
    padding: 8,
  },
  disabledButton: {
    opacity: 0.5,
  },
  pageNumbersContainer: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 8,
  },
  pageButton: {
    minWidth: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: "#f1f1f1",
    justifyContent: "center",
    alignItems: "center",
    marginHorizontal: 4,
  },
  currentPageButton: {
    backgroundColor: "#006C45",
  },
  pageButtonText: {
    fontSize: 14,
    color: "#333",
  },
  currentPageButtonText: {
    color: "white",
    fontWeight: "bold",
  },
  dotsContainer: {
    width: 20,
    alignItems: "center",
  },
  dotsText: {
    fontSize: 14,
    color: "#666",
  },
});

export default QuizPagination;