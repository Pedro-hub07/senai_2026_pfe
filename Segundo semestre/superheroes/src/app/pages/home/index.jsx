import { useEffect, useState } from "react";
import {
  FlatList,
  Image,
  StyleSheet,
  Text,
  View,
  SafeAreaView,
  ActivityIndicator,
  StatusBar,
} from "react-native";

export default function Home() {
  const [herois, setHerois] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState(null);

  const carregaHeroes = async () => {
    try {
      setCarregando(true);
      setErro(null);

      const response = await fetch(
        "https://superheroes-api-one.vercel.app/api/herois"
      );

      if (!response.ok) {
        throw new Error("Erro ao buscar heróis");
      }

      const data = await response.json();
      const lista = Array.isArray(data) ? data : data?.herois || [];

      setHerois(lista);
    } catch (e) {
      setErro(e.message || "Erro inesperado");
    } finally {
      setCarregando(false);
    }
  };

  useEffect(() => {
    carregaHeroes();
  }, []);


  const renderItem = ({ item }) => (
    <View style={styles.card}>

      <Image
        source={{ uri: item.foto }}
        style={styles.imagem}
      />

      <View style={styles.info}>

        <Text style={styles.nome}>
          {item.nome}
        </Text>

        <View style={styles.forcaBox}>
          <Text style={styles.forca}>
            ⚡ Força: {item.forca}
          </Text>
        </View>


        <Text style={styles.tituloHabilidade}>
          Habilidades
        </Text>

        <Text style={styles.habilidade}>
          {item.habilidade}
        </Text>

      </View>

    </View>
  );


  return (
    <SafeAreaView style={styles.container}>

      <StatusBar barStyle="light-content" />

      <Text style={styles.titulo}>
        SUPERHEROES
      </Text>

      <Text style={styles.subtitulo}>
        Conheça os maiores heróis
      </Text>


      {carregando && (
        <ActivityIndicator 
          size="large"
          color="#e50914"
        />
      )}


      {erro && (
        <Text style={styles.erro}>
          Erro: {erro}
        </Text>
      )}


      {!carregando && !erro && (
        <FlatList
          data={herois}
          keyExtractor={(item) => String(item.id)}
          renderItem={renderItem}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{
            paddingBottom: 30,
          }}
        />
      )}

    </SafeAreaView>
  );
}



const styles = StyleSheet.create({

  container:{
    flex:1,
    backgroundColor:"#080808",
    paddingHorizontal:20,
  },


  titulo:{
    color:"#fff",
    fontSize:32,
    fontWeight:"900",
    marginTop:20,
    letterSpacing:2,
  },


  subtitulo:{
    color:"#999",
    fontSize:16,
    marginBottom:25,
  },


  card:{
    backgroundColor:"#171717",
    borderRadius:20,
    marginBottom:20,
    overflow:"hidden",

    elevation:8,
    shadowColor:"#000",
    shadowOpacity:0.5,
    shadowRadius:10,
  },


  imagem:{
    width:"100%",
    height:260,
  },


  info:{
    padding:18,
  },


  nome:{
    color:"#fff",
    fontSize:26,
    fontWeight:"bold",
    marginBottom:12,
  },


  forcaBox:{
    backgroundColor:"#e50914",
    alignSelf:"flex-start",
    paddingHorizontal:12,
    paddingVertical:6,
    borderRadius:20,
    marginBottom:15,
  },


  forca:{
    color:"#fff",
    fontWeight:"bold",
  },


  tituloHabilidade:{
    color:"#ffc107",
    fontSize:18,
    fontWeight:"bold",
    marginBottom:5,
  },


  habilidade:{
    color:"#ddd",
    fontSize:15,
    lineHeight:22,
  },


  erro:{
    color:"#ff4444",
    fontSize:18,
    marginTop:20,
  }

});