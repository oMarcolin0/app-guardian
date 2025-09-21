import { Link, router } from "expo-router";
import { useState } from "react";
import { View, Text, TextInput, StyleSheet, Pressable } from "react-native";
import { FontAwesome } from '@expo/vector-icons';

export default function Login() {
  const [focusedInput, setFocusedInput] = useState<string | null>(null);

  return (
    <View style={styles.container}>

 
      <View style={styles.header}>
        <Text style={styles.headerText}>Login</Text>
      </View>

      <View style={styles.formContainer}>
        <TextInput
          placeholder="Email"
          style={[
            styles.input,
            focusedInput === "email" && styles.inputFocused,
          ]}
          keyboardType="email-address"
          onFocus={() => setFocusedInput("email")}
          onBlur={() => setFocusedInput(null)}
        />
        <TextInput
          placeholder="Senha"
          style={[
            styles.input,
            focusedInput === "password" && styles.inputFocused,
          ]}
          secureTextEntry
          onFocus={() => setFocusedInput("password")}
          onBlur={() => setFocusedInput(null)}
        />

        <Pressable style={styles.button} onPress={() => router.push("/home")}>
                <Text style={styles.buttonText} >Entrar</Text>
        </Pressable>

     
        <View style={styles.containerText}>
          <Text style={styles.text}>Ainda não tem cadastro?</Text>
          <Link href="/signup" style={styles.link}>
            Cadastre-se
          </Link>
        </View>

       
        <View style={styles.socialContainer}>
          <Text style={styles.socialText}>Ou faça login com</Text>

          <View style={styles.socialButtons}>
            <Pressable onPress={() => {}}>
              <FontAwesome name="google" size={40} color="#DB4437" />
            </Pressable>

            <Pressable onPress={() => {}}>
              <FontAwesome name="facebook" size={40} color="#4267B2" />
            </Pressable>

            <Pressable onPress={() => {}}>
              <FontAwesome name="apple" size={40} color="#000" />
            </Pressable>
          </View>
        </View>

      </View>
    </View>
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
    padding: 20 },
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
  socialContainer: { 
    marginTop: 30, 
    alignItems: "center" 
  },
  socialText: { 
    color: "#555", 
    fontSize: 14, 
    marginBottom: 10 
  },
  socialButtons: { 
    flexDirection: "row", 
    justifyContent: "space-around", 
    width: "60%" 
  }, 
});
