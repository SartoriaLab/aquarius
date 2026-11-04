# Narração (pt-BR): uma linha por trecho do vídeo

Voz: `pt-BR-ThalitaMultilingualNeural` (edge-tts), gerada por `narrar.py`. Cenas sincronizadas pelo tempo de cada palavra.

| id | cena | texto falado | argumento |
| --- | --- | --- | --- |
| l1 | busca | Tudo começa numa busca. Uma mãe em Taquaritinga digita: natação para bebê... e é ali que a Aquarius precisa aparecer. | ser encontrada |
| l2 | celular, hero | Este é o novo site da Aquarius. Abre rápido no celular, com a água em movimento, e já avisa se a escola está aberta agora. | primeira impressão |
| l3 | celular, turmas | Ela escolhe para quem é a aula: bebê, criança, adulto ou sessenta mais. E vê na hora a turma certa, sem precisar perguntar. | autoatendimento |
| l4 | celular, horários e galeria | O horário de hoje aparece em destaque, e a estrutura aparece em fotos que ampliam com o dedo. | confiança |
| l5 | celular, WhatsApp | Quando ela decide, um toque, e a mensagem chega pronta no WhatsApp, já dizendo qual turma ela quer. Mesmo de noite, com a escola fechada. | lead qualificado, 24 h |
| l6 | desktop | No computador, a mesma experiência. E lembrem: é um protótipo. Textos, fotos, cores e turmas... tudo pode ser ajustado do jeito de vocês. | personalizável |
| l7 | ganhos | Mais famílias encontrando a Aquarius no Google. Menos tempo respondendo as mesmas dúvidas. E mais aulas experimentais na agenda. | resumo dos ganhos |
| l8 | final | Vamos colocar a Aquarius na frente de quem procura natação em Taquaritinga? | chamada |

Refazer: `python record.py assets/rec` (site em http://localhost:4178), `python narrar.py`, depois `npx hyperframes@0.9.11 render` com Node >= 22.
