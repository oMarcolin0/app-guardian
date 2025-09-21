// app/monitoramento.tsx
import React, { useState, useEffect } from "react";
import { View, Text, Alert, Vibration, StyleSheet } from "react-native";
import { Accelerometer } from "expo-sensors";

export default function MonitoramentoScreen() {
  const [data, setData] = useState({ x: 0, y: 0, z: 0 });
  const [alarmTriggered, setAlarmTriggered] = useState(false);

  useEffect(() => {
    const subscription = Accelerometer.addListener(({ x, y, z }) => {
      setData({ x, y, z });

      const acceleration = Math.sqrt(x * x + y * y + z * z);

      if ((acceleration > 25 || acceleration < 3) && !alarmTriggered) {
        setAlarmTriggered(true);
        Vibration.vibrate(2000);
        Alert.alert("⚠️ Alerta!", "Possível queda detectada!");
      }
    });

    Accelerometer.setUpdateInterval(500);

    return () => subscription.remove();
  }, [alarmTriggered]);

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Monitoramento de Quedas</Text>
      <Text>X: {data.x.toFixed(2)}</Text>
      <Text>Y: {data.y.toFixed(2)}</Text>
      <Text>Z: {data.z.toFixed(2)}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { 
    flex: 1, 
    justifyContent: "center", 
    alignItems: "center" 
},
  title: { 
    fontSize: 20, 
    fontWeight: "bold", 
    marginBottom: 20 
},
});
