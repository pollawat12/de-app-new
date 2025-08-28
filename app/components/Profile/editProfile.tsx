import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  ScrollView,
  Modal,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Alert
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import axios from 'axios';
import Constants from "expo-constants";
const API_URL = Constants.expoConfig?.extra?.M_API || ""; 
import { UserData } from '../../types/user';

interface EditProfileProps {
  visible: boolean;
  user: UserData | null;
  onClose: () => void;
  onUpdate: (updatedUser: UserData) => void;
}

interface FormData {
  username: string;
  email: string;
  display_name: string;
  nickname: string;
  first_name: string;
  last_name: string;
  password: string;
  old_password: string;
}

const EditProfileModal: React.FC<EditProfileProps> = ({
  visible,
  user,
  onClose,
  onUpdate
}) => {
  const [formData, setFormData] = useState<FormData>({
    username: '',
    email: '',
    display_name: '',
    nickname: '',
    first_name: '',
    last_name: '',
    password: '',
    old_password: ''
  });
  
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [changePassword, setChangePassword] = useState<boolean>(false);

  useEffect(() => {
    if (user) {
      setFormData({
        username: user.username || '',
        email: user.email || '',
        display_name: user.display_name || '',
        nickname: user.nickname || '',
        first_name: user.first_name || '',
        last_name: user.last_name || '',
        password: '',
        old_password: ''
      });
    }
  }, [user]);

  const handleChange = (key: keyof FormData, value: string) => {
    setFormData(prev => ({
      ...prev,
      [key]: value
    }));
  };

  const validateForm = (): boolean => {
    if (!formData.username.trim()) {
      setError('ชื่อผู้ใช้ไม่สามารถเว้นว่างได้');
      return false;
    }
    
    if (!formData.email.trim()) {
      setError('อีเมลไม่สามารถเว้นว่างได้');
      return false;
    }
    
    if (!formData.email.includes('@')) {
      setError('กรุณาใส่อีเมลที่ถูกต้อง');
      return false;
    }
    
    if (changePassword) {
      if (!formData.old_password) {
        setError('กรุณาใส่รหัสผ่านปัจจุบัน');
        return false;
      }
      
      if (!formData.password) {
        setError('กรุณาใส่รหัสผ่านใหม่');
        return false;
      }
      
      if (formData.password.length < 8) {
        setError('รหัสผ่านใหม่ต้องมีความยาวอย่างน้อย 8 ตัวอักษร');
        return false;
      }
    }
    
    return true;
  };

  const handleSubmit = async () => {
    setError(null);
    
    if (!validateForm()) {
      return;
    }
    
    setLoading(true);
    
    try {
    const username = Constants.expoConfig?.extra?.Basic_Username || ""; 
    const password = Constants.expoConfig?.extra?.Basic_Password || ""; 

      // Create Base64 encoded auth string
      const auth = btoa(`${username}:${password}`);
            
      // Prepare payload - only include password fields if changing password
      const payload: Partial<FormData> = {
        username: formData.username,
        email: formData.email,
        display_name: formData.display_name,
        nickname: formData.nickname,
        first_name: formData.first_name,
        last_name: formData.last_name
      };
      
      if (changePassword) {
        payload.password = formData.password;
        payload.old_password = formData.old_password;
      }
      
      const response = await axios.put(
        `${API_URL}/users/${user?.id}`,
        payload,
        {
          headers: {
            Authorization: `Basic ${auth}`,
            'Content-Type': 'application/json'
          }
        }
      );
      
      if (response.data) {
        onUpdate(response.data);
        Alert.alert('สำเร็จ', 'อัปเดตข้อมูลโปรไฟล์เรียบร้อยแล้ว');
        
        // Close modal on success
        if (!changePassword) {
          onClose();
        } else {
          // Reset password fields if we updated password
          setFormData(prev => ({
            ...prev,
            password: '',
            old_password: ''
          }));
          setChangePassword(false);
        }
      }
    } catch (error: any) {
      console.error('Error updating profile:', error);
      setError(
        error.response?.data?.message || 
        'เกิดข้อผิดพลาดในการอัปเดตข้อมูล กรุณาลองใหม่อีกครั้ง'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="fullScreen"
    >
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <View style={styles.container}>
          {/* Header */}
          <View style={styles.header}>
            <TouchableOpacity 
              style={styles.closeButton} 
              onPress={onClose}
              disabled={loading}
            >
              <Ionicons name="close" size={24} color="#333" />
            </TouchableOpacity>
            <Text style={styles.headerTitle}>แก้ไขข้อมูลส่วนตัว</Text>
            <TouchableOpacity 
              style={[styles.saveButton, loading && styles.disabledButton]} 
              onPress={handleSubmit}
              disabled={loading}
            >
              {loading ? (
                <ActivityIndicator size="small" color="#fff" />
              ) : (
                <Text style={styles.saveButtonText}>บันทึก</Text>
              )}
            </TouchableOpacity>
          </View>
          
          <ScrollView style={styles.formContainer}>
            {/* Error message if any */}
            {error && (
              <View style={styles.errorContainer}>
                <Text style={styles.errorText}>{error}</Text>
              </View>
            )}
            
            {/* Form fields */}
            <View style={styles.fieldContainer}>
              <Text style={styles.label}>ชื่อผู้ใช้ *</Text>
              <TextInput
                style={styles.input}
                value={formData.username}
                onChangeText={(value) => handleChange('username', value)}
                placeholder="ชื่อผู้ใช้"
                autoCapitalize="none"
                editable={!loading}
              />
            </View>
            
            <View style={styles.fieldContainer}>
              <Text style={styles.label}>อีเมล *</Text>
              <TextInput
                style={styles.input}
                value={formData.email}
                onChangeText={(value) => handleChange('email', value)}
                placeholder="อีเมล"
                keyboardType="email-address"
                autoCapitalize="none"
                editable={!loading}
              />
            </View>
            
            <View style={styles.fieldContainer}>
              <Text style={styles.label}>ชื่อที่แสดง</Text>
              <TextInput
                style={styles.input}
                value={formData.display_name}
                onChangeText={(value) => handleChange('display_name', value)}
                placeholder="ชื่อที่แสดง"
                editable={!loading}
              />
            </View>
            
            <View style={styles.fieldContainer}>
              <Text style={styles.label}>ชื่อเล่น</Text>
              <TextInput
                style={styles.input}
                value={formData.nickname}
                onChangeText={(value) => handleChange('nickname', value)}
                placeholder="ชื่อเล่น"
                editable={!loading}
              />
            </View>
            
            <View style={styles.row}>
              <View style={[styles.fieldContainer, styles.halfField]}>
                <Text style={styles.label}>ชื่อ</Text>
                <TextInput
                  style={styles.input}
                  value={formData.first_name}
                  onChangeText={(value) => handleChange('first_name', value)}
                  placeholder="ชื่อ"
                  editable={!loading}
                />
              </View>
              
              <View style={[styles.fieldContainer, styles.halfField]}>
                <Text style={styles.label}>นามสกุล</Text>
                <TextInput
                  style={styles.input}
                  value={formData.last_name}
                  onChangeText={(value) => handleChange('last_name', value)}
                  placeholder="นามสกุล"
                  editable={!loading}
                />
              </View>
            </View>
            
            {/* Change password toggle */}
            <TouchableOpacity 
              style={styles.passwordToggle}
              onPress={() => setChangePassword(!changePassword)}
              disabled={loading}
            >
              <Ionicons 
                name={changePassword ? "chevron-down-circle" : "chevron-forward-circle"} 
                size={20} 
                color="#0066cc" 
              />
              <Text style={styles.passwordToggleText}>เปลี่ยนรหัสผ่าน</Text>
            </TouchableOpacity>
            
            {/* Password fields (conditional) */}
            {changePassword && (
              <>
                <View style={styles.fieldContainer}>
                  <Text style={styles.label}>รหัสผ่านปัจจุบัน *</Text>
                  <TextInput
                    style={styles.input}
                    value={formData.old_password}
                    onChangeText={(value) => handleChange('old_password', value)}
                    placeholder="รหัสผ่านปัจจุบัน"
                    secureTextEntry
                    editable={!loading}
                  />
                </View>
                
                <View style={styles.fieldContainer}>
                  <Text style={styles.label}>รหัสผ่านใหม่ *</Text>
                  <TextInput
                    style={styles.input}
                    value={formData.password}
                    onChangeText={(value) => handleChange('password', value)}
                    placeholder="รหัสผ่านใหม่"
                    secureTextEntry
                    editable={!loading}
                  />
                  <Text style={styles.passwordHint}>
                    รหัสผ่านควรมีความยาวอย่างน้อย 8 ตัวอักษร
                  </Text>
                </View>
              </>
            )}
            
            <View style={styles.bottomSpace} />
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingTop: Platform.OS === 'ios' ? 50 : 16,
    paddingBottom: 16,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  closeButton: {
    padding: 8,
  },
  saveButton: {
    backgroundColor: '#0066cc',
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 6,
  },
  disabledButton: {
    backgroundColor: '#999',
  },
  saveButtonText: {
    color: '#fff',
    fontWeight: '600',
  },
  formContainer: {
    flex: 1,
    padding: 16,
  },
  errorContainer: {
    padding: 12,
    backgroundColor: '#ffebee',
    borderRadius: 6,
    marginBottom: 16,
  },
  errorText: {
    color: '#d32f2f',
  },
  fieldContainer: {
    marginBottom: 20,
  },
  label: {
    fontSize: 14,
    fontWeight: '500',
    color: '#555',
    marginBottom: 8,
  },
  input: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 6,
    padding: 12,
    fontSize: 16,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  halfField: {
    width: '48%',
  },
  passwordToggle: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
    padding: 4,
  },
  passwordToggleText: {
    color: '#0066cc',
    marginLeft: 6,
    fontSize: 15,
    fontWeight: '500',
  },
  passwordHint: {
    fontSize: 12,
    color: '#666',
    marginTop: 6,
  },
  bottomSpace: {
    height: 100,
  },
});

export default EditProfileModal;