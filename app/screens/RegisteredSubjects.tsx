import React, { useState, useEffect } from 'react';
import {
  StyleSheet,
  Text,
  View,
  TextInput,
  TouchableOpacity,
  FlatList,
  ActivityIndicator,
  Alert,
  SafeAreaView,
  KeyboardAvoidingView,
  Platform,
  Modal,
  ScrollView,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';

const SubjectRegistrationScreen = () => {
  const [studentCode, setStudentCode] = useState('');
  const [registerYear, setRegisterYear] = useState('2568');
  const [registerSemester, setRegisterSemester] = useState('1');
  const [subjects, setSubjects] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  // Modal states
  const [yearModalVisible, setYearModalVisible] = useState(false);
  const [semesterModalVisible, setSemesterModalVisible] = useState(false);

  // Generate year options (current Thai year and 5 years before)
  const currentThaiYear = new Date().getFullYear() + 543;
  const yearOptions = Array.from({ length: 5 }, (_, i) => String(currentThaiYear - i));
  
  // Semester options
  const semesterOptions = ['1', '2', '3'];

  // API base URL
  const apiSubject = 'https://dssj.stou.ac.th/api/data/student_register'; // Replace with your actual API endpoint

  const fetchSubjects = async () => {
    // Validate input
    if (!studentCode.trim()) {
      Alert.alert('ข้อผิดพลาด', 'กรุณากรอกรหัสนักศึกษา');
      return;
    }

    try {
      setLoading(true);
      setError(null);

      const apiUrl = `${apiSubject}?register_year=${registerYear}&register_semester=${registerSemester}&student_code=${studentCode}`;
      console.log('Fetching from URL:', apiUrl);

      const subjectsResponse = await fetch(
        apiUrl,
        {
          headers: {
            'Content-Type': 'application/json',
            'api-token': '$2y$10$TY2vwRplhBQwy1b.nfI2y.PkQzBFb3mEtpkr1ptubTKZfPw6yH.Ae',
          },
        },
      );

      if (!subjectsResponse.ok) {
        // console.log('Response status:', subjectsResponse.status);
        // console.log('Response headers:', JSON.stringify(subjectsResponse.headers));
        const textResponse = await subjectsResponse.text();
        // console.log('Response text:', textResponse.substring(0, 500)); // Log first 500 chars for debugging
        throw new Error(`API Error: ${subjectsResponse.status}`);
      }

      // Get the response as text first for debugging
      const responseText = await subjectsResponse.text();
      
      // Check if the response starts with "<" which indicates HTML
      if (responseText.trim().startsWith('<')) {
        console.log('Received HTML instead of JSON:', responseText.substring(0, 500));
        throw new Error('Received HTML response instead of JSON');
      }

      // Try to parse the JSON
      let data;
      try {
        data = JSON.parse(responseText);
      } catch (parseError) {
        console.log('JSON parse error:', (parseError as Error).message);
        console.log('Response text causing parse error:', responseText.substring(0, 500));
        throw new Error(`JSON parse error: ${(parseError as Error).message}`);
      }
      
      // Check if the response has a success property
      if (data.success) {
        setSubjects(data.results || []);
      } else {
        console.log('API returned success=false:', JSON.stringify(data));
        throw new Error(data.message || 'Data fetching failed');
      }
    } catch (err) {
      console.error('Error in fetchSubjects:', err);
      setError((err instanceof Error ? err.message : 'เกิดข้อผิดพลาดในการดึงข้อมูล'));
      const errorMessage = err instanceof Error ? err.message : 'Unknown error occurred';
      Alert.alert('ข้อผิดพลาด', `ไม่สามารถดึงข้อมูลรายวิชาได้: ${errorMessage}`);
    } finally {
      setLoading(false);
    }
  };

  // Define the type for the subject item
  interface SubjectItem {
    subj_code: string;
    year_subj_tha_name: string;
    pre_name_t: string;
    first_name_tha: string;
    last_name_tha: string;
    student_subtype_name: string;
    reg_stype_name: string;
  }
  
  const renderSubjectItem = ({ item }: { item: SubjectItem }) => (
    <View style={styles.subjectItem}>
      <Text style={styles.subjectCode}>{item.subj_code}</Text>
      <Text style={styles.subjectName}>{item.year_subj_tha_name}</Text>
      <View style={styles.studentInfoContainer}>
        <Text style={styles.studentInfo}>
          {item.pre_name_t} {item.first_name_tha} {item.last_name_tha}
        </Text>
        <Text style={styles.studentSubtype}>
          {item.student_subtype_name} - {item.reg_stype_name}
        </Text>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.keyboardAvoid}
      >
        <StatusBar style="auto" />
        
        <View style={styles.header}>
          <Text style={styles.headerText}>ลงทะเบียนรายวิชา</Text>
        </View>

        <View style={styles.inputContainer}>
          <Text style={styles.label}>รหัสนักศึกษา</Text>
          <TextInput
            style={styles.input}
            placeholder="กรอกรหัสนักศึกษา"
            value={studentCode}
            onChangeText={setStudentCode}
            keyboardType="numeric"
          />

          <View style={styles.pickerRow}>
            <View style={styles.pickerContainer}>
              <Text style={styles.label}>ภาคเรียน</Text>
              <TouchableOpacity 
                style={styles.pickerButton} 
                onPress={() => setSemesterModalVisible(true)}
              >
                <Text style={styles.pickerButtonText}>{registerSemester}</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.pickerContainer}>
              <Text style={styles.label}>ปีการศึกษา</Text>
              <TouchableOpacity 
                style={styles.pickerButton} 
                onPress={() => setYearModalVisible(true)}
              >
                <Text style={styles.pickerButtonText}>{registerYear}</Text>
              </TouchableOpacity>
            </View>
          </View>

          <TouchableOpacity style={styles.button} onPress={fetchSubjects}>
            <Text style={styles.buttonText}>ค้นหา</Text>
          </TouchableOpacity>
        </View>

        {/* Semester Selection Modal */}
        <Modal
          animationType="slide"
          transparent={true}
          visible={semesterModalVisible}
          onRequestClose={() => setSemesterModalVisible(false)}
        >
          <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>
              <Text style={styles.modalTitle}>เลือกภาคเรียน</Text>
              
              <ScrollView>
                {semesterOptions.map((semester) => (
                  <TouchableOpacity
                    key={semester}
                    style={[
                      styles.modalItem,
                      registerSemester === semester && styles.selectedModalItem
                    ]}
                    onPress={() => {
                      setRegisterSemester(semester);
                      setSemesterModalVisible(false);
                    }}
                  >
                    <Text style={[
                      styles.modalItemText,
                      registerSemester === semester && styles.selectedModalItemText
                    ]}>{semester}</Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>
              
              <TouchableOpacity
                style={styles.modalCloseButton}
                onPress={() => setSemesterModalVisible(false)}
              >
                <Text style={styles.modalCloseButtonText}>ปิด</Text>
              </TouchableOpacity>
            </View>
          </View>
        </Modal>

        {/* Year Selection Modal */}
        <Modal
          animationType="slide"
          transparent={true}
          visible={yearModalVisible}
          onRequestClose={() => setYearModalVisible(false)}
        >
          <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>
              <Text style={styles.modalTitle}>เลือกปีการศึกษา</Text>
              
              <ScrollView>
                {yearOptions.map((year) => (
                  <TouchableOpacity
                    key={year}
                    style={[
                      styles.modalItem,
                      registerYear === year && styles.selectedModalItem
                    ]}
                    onPress={() => {
                      setRegisterYear(year);
                      setYearModalVisible(false);
                    }}
                  >
                    <Text style={[
                      styles.modalItemText,
                      registerYear === year && styles.selectedModalItemText
                    ]}>{year}</Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>
              
              <TouchableOpacity
                style={styles.modalCloseButton}
                onPress={() => setYearModalVisible(false)}
              >
                <Text style={styles.modalCloseButtonText}>ปิด</Text>
              </TouchableOpacity>
            </View>
          </View>
        </Modal>

        {loading ? (
          <ActivityIndicator size="large" color="#0066CC" style={styles.loader} />
        ) : error ? (
          <Text style={styles.errorText}>{error}</Text>
        ) : (
          <View style={styles.resultsContainer}>
            <Text style={styles.resultsHeader}>
              {subjects.length > 0 
                ? `ผลการค้นหา (${subjects.length} รายวิชา)` 
                : 'ยังไม่มีรายวิชาที่แสดง'}
            </Text>
            <FlatList
              data={subjects}
              renderItem={renderSubjectItem}
              keyExtractor={(item) => item.subj_code.toString()}
              ListEmptyComponent={
                studentCode.trim() ? (
                  <Text style={styles.emptyText}>ไม่พบรายวิชาที่ลงทะเบียน</Text>
                ) : null
              }
            />
          </View>
        )}
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
    height: '100%',
  },
  keyboardAvoid: {
    flex: 1,
  },
  header: {
    backgroundColor: '#4CAF50', // Green header
    padding: 15,
    alignItems: 'center',
  },
  headerText: {
    color: 'white',
    fontSize: 18,
    fontWeight: 'bold',
  },
  inputContainer: {
    padding: 16,
    backgroundColor: 'white',
    margin: 16,
    borderRadius: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  label: {
    fontSize: 14,
    marginBottom: 6,
    color: '#333',
    fontWeight: '500',
  },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 4,
    padding: 10,
    marginBottom: 16,
    fontSize: 16,
  },
  pickerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  pickerContainer: {
    width: '48%',
  },
  pickerButton: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 4,
    padding: 12,
    backgroundColor: '#f9f9f9',
  },
  pickerButtonText: {
    fontSize: 16,
    color: '#333',
  },
  button: {
    backgroundColor: '#FFEB3B', // Yellow button
    padding: 15,
    borderRadius: 4,
    alignItems: 'center',
  },
  buttonText: {
    color: '#333', // Darker text for better contrast on yellow
    fontWeight: 'bold',
    fontSize: 16,
  },
  loader: {
    marginTop: 30,
  },
  errorText: {
    color: 'red',
    textAlign: 'center',
    margin: 20,
  },
  resultsContainer: {
    flex: 1,
    padding: 10,

  },
  resultsHeader: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 10,
  },
  subjectItem: {
    backgroundColor: 'white',
    padding: 15,
    borderRadius: 8,
    marginBottom: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
    borderLeftWidth: 4,
    borderLeftColor: '#4CAF50', // Green accent
  },
  subjectCode: {
    fontWeight: 'bold',
    fontSize: 16,
    color: '#4CAF50', // Green text
  },
  subjectName: {
    fontSize: 14,
    marginTop: 4,
    fontWeight: '500',
  },
  studentInfoContainer: {
    marginTop: 0,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: '#f0f0f0',
  },
  studentInfo: {
    fontSize: 13,
    color: '#666',
  },
  studentSubtype: {
    fontSize: 12,
    color: '#888',
    marginTop: 2,
  },
  emptyText: {
    textAlign: 'center',
    color: '#666',
    marginTop: 30,
    fontSize: 16,
  },
  // Modal styles
  modalOverlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  modalContent: {
    width: '80%',
    maxHeight: '60%',
    backgroundColor: 'white',
    borderRadius: 8,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 15,
  },
  modalItem: {
    padding: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  selectedModalItem: {
    backgroundColor: '#e8f5e9', // Light green background
  },
  modalItemText: {
    fontSize: 16,
  },
  selectedModalItemText: {
    color: '#4CAF50', // Green text
    fontWeight: 'bold',
  },
  modalCloseButton: {
    marginTop: 15,
    padding: 12,
    backgroundColor: '#FFEB3B', // Yellow button
    borderRadius: 4,
    alignItems: 'center',
  },
  modalCloseButtonText: {
    fontSize: 16,
    color: '#333',
    fontWeight: '500',
  },
});

export default SubjectRegistrationScreen;