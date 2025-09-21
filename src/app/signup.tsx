import { Link } from "expo-router";
import { useState } from "react";
import { View, Text, TextInput, StyleSheet, Pressable, ScrollView } from "react-native";

export default function Signup() {
  const [focusedInput, setFocusedInput] = useState<string | null>(null);

  return (
    <ScrollView contentContainerStyle={{ flexGrow: 1 }} style={styles.container}>
      
    
      <View style={styles.header}>
        <Text style={styles.headerText}>Cadastro</Text>
      </View>

   
      <View style={styles.formContainer}>
        <TextInput
          placeholder="Nome"
          style={[styles.input, focusedInput === "name" && styles.inputFocused]}
          onFocus={() => setFocusedInput("name")}
          onBlur={() => setFocusedInput(null)}
        />
        <TextInput
          placeholder="Email"
          style={[styles.input, focusedInput === "email" && styles.inputFocused]}
          keyboardType="email-address"
          onFocus={() => setFocusedInput("email")}
          onBlur={() => setFocusedInput(null)}
        />
        <TextInput
          placeholder="Senha"
          style={[styles.input, focusedInput === "password" && styles.inputFocused]}
          secureTextEntry
          onFocus={() => setFocusedInput("password")}
          onBlur={() => setFocusedInput(null)}
        />
        <TextInput
          placeholder="Confirmar senha"
          style={[styles.input, focusedInput === "confirm" && styles.inputFocused]}
          secureTextEntry
          onFocus={() => setFocusedInput("confirm")}
          onBlur={() => setFocusedInput(null)}
        />

        <Pressable style={styles.button} onPress={() => {}}>
          <Text style={styles.buttonText}>Cadastrar</Text>
        </Pressable>

    
        <View style={styles.containerText}>
          <Text style={styles.text}>Já tem uma conta?</Text>
          <Link href="/login" style={styles.link}>
            Faça login
          </Link>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { 
    flex: 1, 
    backgroundColor: "#f8fafc" 
  },
  header: { 
    backgroundColor: "#3b82f6", 
    paddingVertical: 80, 
    alignItems: "center", 
    justifyContent: "center" 
  },
  headerText: { 
    color: "#fff", 
    fontSize: 36, 
    fontWeight: "bold" 
  },
  formContainer: { 
    flex: 1, 
    backgroundColor: "#fff", 
    marginTop: -20, 
    borderTopLeftRadius: 20, 
    borderTopRightRadius: 20, 
    padding: 20 
  },
  input: { 
    borderWidth: 1, 
    borderColor: "#ccc", 
    borderRadius: 8, 
    padding: 12, 
    marginBottom: 15 
  },
  inputFocused: { 
    borderColor: "#3b82f6", 
    borderWidth: 2 
  },
  button: { 
    backgroundColor: "#3b82f6", 
    padding: 15, 
    borderRadius: 8, 
    alignItems: "center", 
    marginTop: 10 
  },
  buttonText: { 
    color: "#fff", 
    fontWeight: "bold", 
    fontSize: 16 
  },
  containerText: { 
    marginTop: 20, 
    alignItems: "center" 
  },
  text: { 
    color: "#555", 
    fontSize: 14 
  },
  link: { 
    color: "#3b82f6", 
    fontWeight: "bold", 
    marginTop: 5, 
    fontSize: 14 
  },
});
