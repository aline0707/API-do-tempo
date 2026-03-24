const axios = require('axios');

// Coordenadas de Sumaré, SP (Latitude e Longitude)
const lat = -22.82;
const lon = -47.26;

async function consultarTempo() {
  console.log("Buscando o clima em Sumaré...");

  try {
    // O papel do Axios: ir até a URL e trazer o JSON
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current_weather=true`;
    
    const resposta = await axios.get(url);

    // O Axios já nos entrega o "data" mastigado como objeto
    const dados = resposta.data.current_weather;

    console.log("--- RESULTADO ---");
    console.log(`Temperatura: ${dados.temperature}°C`);
    console.log(`Vento: ${dados.windspeed} km/h`);
    console.log(`Hora da Consulta: ${dados.time}`);
    console.log("-----------------");

  } catch (erro) {
    console.error("Ops! Erro ao buscar o tempo:", erro.message);
  }
}

consultarTempo();