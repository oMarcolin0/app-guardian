import React, { useState } from 'react';
import { View, Text, Modal, TouchableOpacity, FlatList, StyleSheet, ActivityIndicator } from 'react-native';
import { useBluetooth } from '../app/useBluetooth';

interface BluetoothModalProps {
  visible: boolean;
  onClose: () => void;
  onDeviceSelect: (deviceId: string) => void;
  connectedDevice: string | null;
}

const BluetoothModal: React.FC<BluetoothModalProps> = ({ 
  visible, 
  onClose, 
  onDeviceSelect,
  connectedDevice 
}) => {
  const {
    bluetoothAvailable,
    isScanning,
    devices,
    isConnected,
    deviceData,
    startScan,
    connectToDevice,
    disconnectDevice,
    errorMessage
  } = useBluetooth();

  const [selectedDevice, setSelectedDevice] = useState<string | null>(null);

if (!bluetoothAvailable) {
    return <Text>Bluetooth não disponível neste dispositivo</Text>;
  }
  
  const SERVICE_UUID = '0000180d-0000-1000-8000-00805f9b34fb'; 
  const CHARACTERISTIC_UUID = '00002a37-0000-1000-8000-00805f9b34fb'; 

  const handleDeviceSelect = async (deviceId: string) => {
    setSelectedDevice(deviceId);
    try {
     
      await connectToDevice(deviceId, SERVICE_UUID, CHARACTERISTIC_UUID);
      onDeviceSelect(deviceId);
    } catch (error) {
      console.log('Erro ao conectar:', error);
    }
  };

  const handleStartScan = () => {
    setSelectedDevice(null);
    startScan();
  };

  const handleDisconnect = async () => {
    await disconnectDevice();
    setSelectedDevice(null);
    onDeviceSelect(''); 
  };

  return (
    <Modal
      visible={visible}
      transparent={true}
      animationType="slide"
      onRequestClose={onClose}
    >
      <View style={styles.modalContainer}>
        <View style={styles.modalContent}>
          <Text style={styles.title}>Parear Dispositivo Bluetooth</Text>
          
          {errorMessage && (
            <Text style={styles.errorText}>{errorMessage}</Text>
          )}

          
          {isConnected && connectedDevice && (
            <TouchableOpacity 
              style={[styles.button, styles.disconnectButton]}
              onPress={handleDisconnect}
            >
              <Text style={styles.buttonText}>Desconectar</Text>
            </TouchableOpacity>
          )}

          <View style={styles.buttonContainer}>
            <TouchableOpacity 
              style={[styles.button, isScanning && styles.buttonDisabled]}
              onPress={handleStartScan}
              disabled={isScanning}
            >
              {isScanning ? (
                <ActivityIndicator color="white" />
              ) : (
                <Text style={styles.buttonText}>
                  {devices.length > 0 ? 'Buscar Novamente' : 'Procurar Dispositivos'}
                </Text>
              )}
            </TouchableOpacity>

            <TouchableOpacity 
              style={[styles.button, styles.closeButton]}
              onPress={onClose}
            >
              <Text style={styles.buttonText}>Fechar</Text>
            </TouchableOpacity>
          </View>

          {isScanning && devices.length === 0 && (
            <Text style={styles.scanningText}>Procurando dispositivos...</Text>
          )}

          <FlatList
            data={devices}
            keyExtractor={item => item.id}
            style={styles.list}
            renderItem={({ item }) => (
              <TouchableOpacity
                style={[
                  styles.deviceItem,
                  selectedDevice === item.id && styles.selectedDevice,
                  connectedDevice === item.id && styles.connectedDevice
                ]}
                onPress={() => handleDeviceSelect(item.id)}
                disabled={isConnected && connectedDevice !== item.id}
              >
                <Text style={styles.deviceName}>
                  {item.name || 'Dispositivo Desconhecido'}
                  {connectedDevice === item.id && ' ✅'}
                </Text>
                <Text style={styles.deviceId}>{item.id}</Text>
                <Text style={styles.deviceRSSI}>RSSI: {item.rssi}</Text>
                
                {selectedDevice === item.id && !isConnected && (
                  <ActivityIndicator size="small" color="#007AFF" style={styles.connectingIndicator} />
                )}
              </TouchableOpacity>
            )}
            ListEmptyComponent={
              !isScanning ? (
                <Text style={styles.emptyText}>
                  Nenhum dispositivo encontrado. Clique em Procurar Dispositivos
                </Text>
              ) : null
            }
          />

          {isConnected && deviceData && (
            <View style={styles.connectedContainer}>
              <Text style={styles.connectedText}>✅ Conectado</Text>
              <Text style={styles.dataText}>Dados: {deviceData}</Text>
            </View>
          )}
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({

  modalContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  modalContent: {
    backgroundColor: 'white',
    padding: 20,
    borderRadius: 15,
    width: '90%',
    maxHeight: '80%',
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 15,
    textAlign: 'center',
    color: '#333',
  },
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 15,
  },
  button: {
    backgroundColor: '#007AFF',
    padding: 12,
    borderRadius: 8,
    flex: 1,
    marginHorizontal: 5,
    alignItems: 'center',
  },
  closeButton: {
    backgroundColor: '#FF3B30',
  },
  buttonDisabled: {
    backgroundColor: '#CCC',
  },
  buttonText: {
    color: 'white',
    fontWeight: 'bold',
  },
  list: {
    maxHeight: 300,
    marginBottom: 15,
  },
  deviceItem: {
    padding: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#EEE',
  },
  selectedDevice: {
    backgroundColor: '#E3F2FD',
    borderRadius: 8,
  },
  deviceName: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
  },
  deviceId: {
    fontSize: 12,
    color: '#666',
    marginBottom: 2,
  },
  deviceRSSI: {
    fontSize: 12,
    color: '#888',
  },
  connectingIndicator: {
    position: 'absolute',
    right: 15,
    top: '50%',
    marginTop: -10,
  },
  emptyText: {
    textAlign: 'center',
    color: '#888',
    fontStyle: 'italic',
    padding: 20,
  },
  scanningText: {
    textAlign: 'center',
    color: '#007AFF',
    marginBottom: 10,
  },
  connectedContainer: {
    backgroundColor: '#E8F5E9',
    padding: 15,
    borderRadius: 8,
    marginTop: 10,
  },
  connectedText: {
    color: '#2E7D32',
    fontWeight: 'bold',
    marginBottom: 5,
  },
  dataText: {
    color: '#555',
  },
  errorText: {
    color: '#D32F2F',
    textAlign: 'center',
    marginBottom: 10,
    backgroundColor: '#FFEBEE',
    padding: 10,
    borderRadius: 5,
  },
  
  disconnectButton: {
    backgroundColor: '#FF3B30',
    marginBottom: 15,
  },
  connectedDevice: {
    backgroundColor: '#C8E6C9',
    borderLeftWidth: 4,
    borderLeftColor: '#4CAF50',
  },
});

export default BluetoothModal;