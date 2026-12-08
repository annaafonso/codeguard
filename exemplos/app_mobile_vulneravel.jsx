// ARQUIVO PROPOSITALMENTE INSEGURO - app React Native para demonstrar o CodeGuard.
import AsyncStorage from "@react-native-async-storage/async-storage";
import { WebView } from "react-native-webview";

export async function fazerLogin(email, senha) {
  const resposta = await fetch("http://api.meuapp.com.br/login", {
    method: "POST",
    body: JSON.stringify({ email, senha }),
  });
  const { token } = await resposta.json();
  console.log("Token recebido: " + token);
  await AsyncStorage.setItem("token", token);
}

export function Ajuda({ url }) {
  return <WebView source={{ uri: url }} originWhitelist={["*"]} />;
}
