import { useState } from "react";
import { View, Text, StyleSheet, Pressable, ScrollView, Modal, Linking, TouchableOpacity, Alert } from "react-native";
import { useRouter } from "expo-router";
import BluetoothModal from "../components/ModalSearchDevice";

export default function Home() {
  const router = useRouter();
  const [alertVisible, setAlertVisible] = useState(false);
  const [searchDeviceModal, setSearchDeviceModal] = useState(false);
  const [connectedDevice, setConnectedDevice] = useState<string | null>(null);
  
  const userName = "Pedro";

  const handleSimularQueda = () => setAlertVisible(true);

  const handleDeviceSelect = (deviceId: string) => {
    setConnectedDevice(deviceId);
    Alert.alert('Sucesso!', 'conectado com sucesso!');
  };

  const ligarSamu = () => {
    Linking.openURL("tel:192");
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ paddingBottom: 20 }}>
      
      <View style={styles.header}>
        <Text style={styles.headerText}>AppGuardian</Text>
      </View>

      <View style={styles.welcomeContainer}>
        <Text style={styles.welcomeText}>Olá, {userName}!</Text>
        <Text style={styles.subText}>Bem-vindo ao seu painel.</Text>
      </View>

    
      <TouchableOpacity 
        style={styles.paringButtonStyle} 
        onPress={() => setSearchDeviceModal(true)}
      >
        <Text style={styles.otherButtonText}>
          {connectedDevice ? 'Gerenciar Dispositivo' : 'Parear Dispositivo'}
        </Text>
      </TouchableOpacity>

      {/* Status da Conexão */}
      {connectedDevice && (
        <View style={styles.connectedDeviceContainer}>
          <Text style={styles.connectedText}>✅ Conectado ao dispositivo</Text>
          <Text style={styles.deviceIdText}>{connectedDevice}</Text>
        </View>
      )}

      
      <BluetoothModal
        visible={searchDeviceModal}
        onClose={() => setSearchDeviceModal(false)}
        onDeviceSelect={handleDeviceSelect}
        connectedDevice={connectedDevice}
      />

      <View style={styles.cardsContainer}>
        <Pressable style={styles.card} onPress={() => router.push("/familiarRegister")}>
          <Text style={styles.cardTitle}>Cadastrar Familiar</Text>
          <Text style={styles.cardSubtitle}>Cadastro do seu familiar para ter mais informações</Text>
        </Pressable>
      </View>  



      <Pressable style={styles.alertButton} onPress={handleSimularQueda}>
        <Text style={styles.buttonText}>Simular Queda</Text>
      </Pressable>

      <Modal
        visible={alertVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setAlertVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Queda Detectada!</Text>
            <Text style={styles.modalText}>
              Um alerta de queda foi detectado. Deseja ligar para o SAMU?
            </Text>

            <View style={styles.modalButtons}>
              <Pressable style={[styles.modalButton, { backgroundColor: "#3b82f6" }]} onPress={ligarSamu}>
                <Text style={styles.modalButtonText}>Ligar para SAMU</Text>
              </Pressable>

              <Pressable style={[styles.modalButton, { backgroundColor: "#ccc" }]} onPress={() => setAlertVisible(false)}>
                <Text style={[styles.modalButtonText, { color: "#000" }]}>Fechar</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
    </ScrollView>
  );
}


const styles = StyleSheet.create({

  container: { 
    flex: 1, 
    backgroundColor: "#f8fafc" ,
    
  },
  header: { 
    backgroundColor: "#3b82f6", 
    paddingVertical: 60, 
    alignItems: "center", 
    justifyContent: "center" 
  },
  headerText: { 
    color: "#fff", 
    fontSize: 28, 
    fontWeight: "bold"
  },
  welcomeContainer: { 
    padding: 20 
  },
  welcomeText: { 
    fontSize: 22, 
    fontWeight: "bold", 
    marginBottom: 5 
  },
  subText: { 
    fontSize: 16, 
    color: "#555", 
    marginBottom: 20 
  },
  cardsContainer: { 
    paddingHorizontal: 20 
  },
  card: { 
    backgroundColor: "#fff", 
    padding: 20, 
    borderRadius: 12, 
    marginBottom: 15, 
    shadowColor: "#000", 
    shadowOpacity: 0.1, 
    shadowRadius: 10, 
    shadowOffset: { 
      width: 0, 
      height: 5 
    }, 
    elevation: 5 
  },
  cardTitle: { 
    fontSize: 18, 
    fontWeight: "bold", 
    marginBottom: 5 
  },
  cardSubtitle: { 
    fontSize: 14, 
    color: "#555" 
  },
  alertButton: { 
    backgroundColor: "#f87171", 
    padding: 15, 
    borderRadius: 8, 
    marginTop: 10, 
    width: "80%", 
    alignSelf: "center", 
    alignItems: "center" 
  },
  buttonText: { 
    color: "#fff", 
    fontWeight: "bold", 
    fontSize: 16,
  },
  modalOverlay: { 
    flex: 1, 
    backgroundColor: "rgba(0,0,0,0.5)", 
    justifyContent: "center", 
    alignItems: "center" 
  },
  modalContent: { 
    backgroundColor: "#fff", 
    padding: 20, 
    borderRadius: 12, 
    width: "80%", 
    alignItems: "center" 
  },
  modalTitle: { 
    fontSize: 20, 
    fontWeight: "bold", 
    marginBottom: 10, 
    color: "#e11d48" 
  },
  modalText: { 
    fontSize: 16, 
    color: "#555", 
    marginBottom: 20, 
    textAlign: "center" 
  },
  modalButtons: { 
    flexDirection: "row", 
    justifyContent: "space-between", 
    width: "100%" 
  },
  modalButton: { 
    flex: 1, 
    padding: 12, 
    borderRadius: 8, 
    alignItems: "center", 
    marginHorizontal: 5 
  },
  modalButtonText: { 
    color: "#fff", 
    fontWeight: "bold", 
    fontSize: 16 
  },
  otherButtonText:{
    fontWeight: "bold", 
    fontSize: 16,
  },
  paringButtonStyle:{
    flex:1,
    width:250,
    height: 64,
    backgroundColor:"#3b82f6",
    alignItems: "center",
    justifyContent:"center",
    marginHorizontal:60,
    marginBottom:20,
    borderRadius: 8,
    elevation:10,
  },
  
  connectedDeviceContainer: {
    backgroundColor: '#E8F5E9',
    padding: 15,
    borderRadius: 8,
    marginHorizontal: 20,
    marginBottom: 20,
    alignItems: 'center',
  },
  connectedText: {
    color: '#2E7D32',
    fontWeight: 'bold',
    marginBottom: 5,
  },
  deviceIdText: {
    color: '#555',
    fontSize: 12,
    textAlign: 'center',
  },
});