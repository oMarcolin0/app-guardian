import { useState, useEffect, useRef, useCallback } from "react";
import { BleManager, Device } from "react-native-ble-plx";
import { Buffer } from 'buffer';
import { Platform, PermissionsAndroid } from "react-native";

let BleManagerInstance: typeof BleManager | null = null;
let isBluetoothModuleAvailable = false;

try {
  BleManagerInstance = BleManager;
  isBluetoothModuleAvailable = true;
} catch (error) {
  console.warn('Módulo react-native-ble-plx não disponível:', error);
}

interface BluetoothState {
  isScanning: boolean;
  devices: Device[];
  isConnected: boolean;
  deviceData: string | null;
  errorMessage: string | null;
  bluetoothState: string;
}

export const useBluetooth = () => {
 
  const managerRef = useRef(isBluetoothModuleAvailable && BleManagerInstance ? new BleManagerInstance() : null);
  const connectedDeviceRef = useRef<Device | null>(null);
  const scanTimeoutRef = useRef<number | null>(null);
  const characteristicSubscriptionRef = useRef<any>(null);

  const [state, setState] = useState<BluetoothState>({
    isScanning: false,
    devices: [],
    isConnected: false,
    deviceData: null,
    errorMessage: null,
    bluetoothState: 'Unknown'
  });

  const [bluetoothAvailable, setBluetoothAvailable] = useState(isBluetoothModuleAvailable);

 
  useEffect(() => {
    if (!isBluetoothModuleAvailable) {
      setState(prev => ({ ...prev, errorMessage: "Módulo Bluetooth não disponível" }));
      setBluetoothAvailable(false);
    }
  }, []);


  const requestPermissions = useCallback(async (): Promise<boolean> => {
    if (!bluetoothAvailable || !managerRef.current) {
      return false;
    }

    if (Platform.OS === 'android') {
      try {
        const androidVersion = Platform.Version as number;
        
        if (androidVersion >= 31) {
          const grants = await PermissionsAndroid.requestMultiple([
            PermissionsAndroid.PERMISSIONS.BLUETOOTH_SCAN,
            PermissionsAndroid.PERMISSIONS.BLUETOOTH_CONNECT,
            PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
          ]);

          return (
            grants['android.permission.BLUETOOTH_SCAN'] === PermissionsAndroid.RESULTS.GRANTED &&
            grants['android.permission.BLUETOOTH_CONNECT'] === PermissionsAndroid.RESULTS.GRANTED &&
            grants['android.permission.ACCESS_FINE_LOCATION'] === PermissionsAndroid.RESULTS.GRANTED
          );
        } else {
          const granted = await PermissionsAndroid.request(
            PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION
          );
          return granted === PermissionsAndroid.RESULTS.GRANTED;
        }
      } catch (err) {
        console.warn('Erro ao solicitar permissões:', err);
        return false;
      }
    }
    return true;
  }, [bluetoothAvailable]);

 
  const checkBluetoothState = useCallback(async (): Promise<boolean> => {
    if (!bluetoothAvailable || !managerRef.current) {
      setState(prev => ({ ...prev, errorMessage: "Bluetooth não disponível" }));
      return false;
    }

    try {
      const currentState = await managerRef.current.state();
      setState(prev => ({ ...prev, bluetoothState: currentState }));
      
      if (currentState === 'PoweredOff') {
        setState(prev => ({ ...prev, errorMessage: "Bluetooth está desligado. Por favor, ligue o Bluetooth." }));
        return false;
      }
      
      if (currentState === 'Unauthorized') {
        setState(prev => ({ ...prev, errorMessage: "Permissão Bluetooth negada. Por favor, conceda as permissões necessárias." }));
        return false;
      }
      
      return currentState === 'PoweredOn';
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Erro desconhecido';
      setState(prev => ({ ...prev, errorMessage: `Erro ao verificar estado do Bluetooth: ${errorMessage}` }));
      return false;
    }
  }, [bluetoothAvailable]);

 
  const clearScanTimeout = useCallback(() => {
    if (scanTimeoutRef.current !== null) {
      clearTimeout(scanTimeoutRef.current);
      scanTimeoutRef.current = null;
    }
  }, []);

  const startScan = useCallback(async () => {
    if (!bluetoothAvailable || !managerRef.current) {
      setState(prev => ({ ...prev, errorMessage: "Bluetooth não disponível" }));
      return;
    }

    try {
      const hasPermissions = await requestPermissions();
      if (!hasPermissions) {
        setState(prev => ({ ...prev, errorMessage: "Permissões de Bluetooth necessárias. Por favor, conceda as permissões para continuar." }));
        return;
      }

      const isBluetoothOn = await checkBluetoothState();
      if (!isBluetoothOn) {
        return;
      }

      setState(prev => ({ ...prev, isScanning: true, devices: [], errorMessage: null }));

      managerRef.current.startDeviceScan(null, null, (error, device) => {
        if (error) {
          console.log("Erro no scan:", error);
          setState(prev => ({ ...prev, isScanning: false, errorMessage: `Erro no scan: ${error.message}` }));
          return;
        }
        
        if (device && (device.name || device.localName)) {
          setState(prev => {
            const deviceExists = prev.devices.find(d => d.id === device.id);
            
            if (!deviceExists) {
              return { ...prev, devices: [...prev.devices, device] };
            }
            
            return {
              ...prev,
              devices: prev.devices.map(d => d.id === device.id ? device : d)
            };
          });
        }
      });

      clearScanTimeout();
      scanTimeoutRef.current = setTimeout(() => {
        if (managerRef.current) {
          managerRef.current.stopDeviceScan();
        }
        setState(prev => ({ ...prev, isScanning: false }));
        
        if (state.devices.length === 0) {
          setState(prev => ({ ...prev, errorMessage: "Nenhum dispositivo encontrado. Verifique se o dispositivo está ligado e próximo." }));
        }
      }, 15000) as unknown as number;

    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Erro desconhecido ao iniciar scan';
      console.log("Erro ao iniciar scan:", error);
      setState(prev => ({ ...prev, isScanning: false, errorMessage: `Erro ao iniciar scan: ${errorMessage}` }));
    }
  }, [requestPermissions, checkBluetoothState, clearScanTimeout, state.devices.length, bluetoothAvailable]);

  const connectToDevice = useCallback(async (deviceId: string, serviceUUID: string, characteristicUUID: string) => {
    if (!bluetoothAvailable || !managerRef.current) {
      setState(prev => ({ ...prev, errorMessage: "Bluetooth não disponível" }));
      throw new Error("Bluetooth não disponível");
    }

    try {
      setState(prev => ({ ...prev, errorMessage: null }));
      
      const device = await managerRef.current.connectToDevice(deviceId);
      connectedDeviceRef.current = device;
      
      await device.discoverAllServicesAndCharacteristics();
      setState(prev => ({ ...prev, isConnected: true }));

      characteristicSubscriptionRef.current = device.monitorCharacteristicForService(
        serviceUUID,
        characteristicUUID,
        (error, characteristic) => {
          if (error) {
            console.log("Erro na leitura:", error);
            setState(prev => ({ ...prev, errorMessage: `Erro na leitura: ${error.message}` }));
            return;
          }
          
          if (characteristic && characteristic.value) {
            try {
              const decoded = Buffer.from(characteristic.value, 'base64').toString('utf8');
              setState(prev => ({ ...prev, deviceData: decoded }));
            } catch (decodeError) {
              console.log("Erro ao decodificar dados:", decodeError);
              setState(prev => ({ ...prev, deviceData: characteristic.value }));
            }
          }
        }
      );

      return characteristicSubscriptionRef.current;

    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Erro desconhecido ao conectar';
      console.log('Erro ao conectar:', error);
      setState(prev => ({ ...prev, errorMessage: `Erro ao conectar: ${errorMessage}`, isConnected: false }));
      throw error;
    }
  }, [bluetoothAvailable]);

  const disconnectDevice = useCallback(async () => {
    try {
      if (characteristicSubscriptionRef.current) {
        characteristicSubscriptionRef.current.remove();
        characteristicSubscriptionRef.current = null;
      }

      if (connectedDeviceRef.current) {
        await connectedDeviceRef.current.cancelConnection();
        connectedDeviceRef.current = null;
      }
      
      if (managerRef.current) {
        managerRef.current.stopDeviceScan();
      }
      clearScanTimeout();
      
      setState(prev => ({ 
        ...prev, 
        isConnected: false,
        isScanning: false,
        deviceData: null,
        errorMessage: null
      }));

    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Erro desconhecido ao desconectar';
      console.log('Erro ao desconectar:', error);
      setState(prev => ({ ...prev, errorMessage: `Erro ao desconectar: ${errorMessage}` }));
    }
  }, [clearScanTimeout]);

  const writeToDevice = useCallback(async (serviceUUID: string, characteristicUUID: string, data: string) => {
    if (!bluetoothAvailable || !connectedDeviceRef.current) {
      setState(prev => ({ ...prev, errorMessage: "Nenhum dispositivo conectado ou Bluetooth não disponível" }));
      return false;
    }

    try {
      const base64Data = Buffer.from(data).toString('base64');
      
      await connectedDeviceRef.current.writeCharacteristicWithResponseForService(
        serviceUUID,
        characteristicUUID,
        base64Data
      );

      console.log("Dados enviados com sucesso");
      return true;

    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Erro desconhecido ao escrever';
      console.log('Erro ao escrever:', error);
      setState(prev => ({ ...prev, errorMessage: `Erro ao escrever: ${errorMessage}` }));
      return false;
    }
  }, [bluetoothAvailable]);

  
  useEffect(() => {
    if (!bluetoothAvailable || !managerRef.current) {
      return;
    }

    let stateSubscription: any = null;

    const setupBluetooth = async () => {
      try {
        stateSubscription = managerRef.current?.onStateChange((bluetoothState) => {
          console.log("Estado do Bluetooth:", bluetoothState);
          setState(prev => ({ ...prev, bluetoothState }));
          
          if (bluetoothState === 'PoweredOff') {
            setState(prev => ({ 
              ...prev, 
              errorMessage: "Bluetooth está desligado",
              isScanning: false,
              isConnected: false
            }));
            disconnectDevice();
          }
        }, true);
      } catch (error) {
        console.log('Erro ao configurar monitoramento Bluetooth:', error);
      }
    };

    setupBluetooth();

    return () => {
      if (stateSubscription) {
        stateSubscription.remove();
      }
      disconnectDevice();
      clearScanTimeout();
    };
  }, [disconnectDevice, clearScanTimeout, bluetoothAvailable]);

  return {
    isScanning: state.isScanning,
    devices: state.devices,
    isConnected: state.isConnected,
    deviceData: state.deviceData,
    errorMessage: state.errorMessage,
    bluetoothState: state.bluetoothState,
    bluetoothAvailable, 
    startScan,
    connectToDevice,
    disconnectDevice,
    writeToDevice,
    checkBluetoothState,
    requestPermissions
  };
};