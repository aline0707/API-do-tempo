process.env.NODE_TLS_REJECT_UNAUTHORIZED = '0';
const express = require('express');
const fs = require('fs');
const app = express();
const PORT = 3000;

app.use(express.static('public'));

app.get('/clima', async (req, res) => {
    try {
        const cidadeInput = req.query.cidade;
        if (!cidadeInput) return res.status(400).json({ erro: "Diga a cidade" });

        // 1. Coordenadas
        const geoUrl = `https://geocoding-api.open-meteo.com/v1/search?name=${cidadeInput}&count=1&language=pt&format=json`;
        const geoRes = await fetch(geoUrl);
        const geoDados = await geoRes.json();

        if (!geoDados.results) return res.status(404).json({ erro: "Cidade não encontrada" });
        const { latitude, longitude, name, admin1 } = geoDados.results[0];

        // 2. Clima (Atual + Próximos dias + Chuva)
        const climaUrl = `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current_weather=true&daily=temperature_2m_max,temperature_2m_min,precipitation_probability_max&timezone=auto`;
        const climaRes = await fetch(climaUrl);
        const climaDados = await climaRes.json();

        // 3. Organiza a semana
        const previsaoSemana = climaDados.daily.time.map((data, index) => ({
            data,
            max: climaDados.daily.temperature_2m_max[index],
            min: climaDados.daily.temperature_2m_min[index],
            chuva: climaDados.daily.precipitation_probability_max[index]
        }));

        // 4. Grava Log
        const log = `[${new Date().toLocaleString()}] ${name}: ${climaDados.current_weather.temperature}°C, Chuva: ${climaDados.daily.precipitation_probability_max[0]}%\n`;
        fs.appendFileSync('public/consultas.txt', log);

        // Resposta mastigada para o Front-end
        res.json({
            cidade: name,
            estado: admin1,
            temperatura: climaDados.current_weather.temperature,
            chuva_hoje: climaDados.daily.precipitation_probability_max[0],
            proximos_dias: previsaoSemana
        });

    } catch (erro) {
        console.error(erro);
        res.status(500).json({ erro: "Erro interno", detalhe: erro.message });
    }
});

app.listen(PORT, () => console.log(`Servidor rodando na porta ${PORT}`));