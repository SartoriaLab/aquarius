"""Gera uma fala por trecho com voz neural (edge-tts) e grava as durações em assets/falas/falas.json."""
import asyncio, json, os, subprocess
import edge_tts

DIR = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(DIR, "assets", "falas")
VOZ = "pt-BR-ThalitaMultilingualNeural"

ROTEIRO = {
    "l1": "Tudo começa numa busca. Uma mãe em Taquaritinga digita: natação para bebê... e é ali que a Aquarius precisa aparecer.",
    "l2": "Este é o novo site da Aquarius. Abre rápido no celular, com a água em movimento, e já avisa se a escola está aberta agora.",
    "l3": "Ela escolhe para quem é a aula: bebê, criança, adulto ou sessenta mais. E vê na hora a turma certa, sem precisar perguntar.",
    "l4": "O horário de hoje aparece em destaque, e a estrutura aparece em fotos que ampliam com o dedo.",
    "l5": "Quando ela decide, um toque, e a mensagem chega pronta no WhatsApp, já dizendo qual turma ela quer. Mesmo de noite, com a escola fechada.",
    "l6": "No computador, a mesma experiência. E lembrem: é um protótipo. Textos, fotos, cores e turmas... tudo pode ser ajustado do jeito de vocês.",
    "l7": "Mais famílias encontrando a Aquarius no Google. Menos tempo respondendo as mesmas dúvidas. E mais aulas experimentais na agenda.",
    "l8": "Vamos colocar a Aquarius na frente de quem procura natação em Taquaritinga?",
}


async def main():
    os.makedirs(OUT, exist_ok=True)
    duracoes = {}
    for nome, texto in ROTEIRO.items():
        mp3 = os.path.join(OUT, f"{nome}.mp3")
        await edge_tts.Communicate(texto, VOZ, rate="-2%").save(mp3)
        dur = float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", mp3],
                                   capture_output=True, text=True).stdout)
        duracoes[nome] = round(dur, 3)
        print(f"{nome:4s} {dur:5.2f}s")
    json.dump(duracoes, open(os.path.join(OUT, "falas.json"), "w"), indent=1)


asyncio.run(main())
