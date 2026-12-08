// Versão CORRIGIDA de app_mobile_vulneravel.jsx - o CodeGuard não deve apontar nada aqui.
import * as SecureStore from "expo-secure-store";
import { WebView } from "react-native-webview";

export async function fazerLogin(email, senha) {
  const resposta = await fetch("https://api.meuapp.com.br/login", {
    method: "POST",
    body: JSON.stringify({ email, senha }),
  });
  const { token } = await resposta.json();
  console.log("Login realizado para", email);
  await SecureStore.setItemAsync("token", token);
}

export function Ajuda({ url }) {
  return <WebView source={{ uri: url }} originWhitelist={["https://meuapp.com.br"]} />;
}
