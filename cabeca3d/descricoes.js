// Explicações curtas: o que é e onde fica. Nunca dizem a causa da dor.
// Precisam de revisão por um profissional de saúde.
const LISTA = [
  [/^Temporalis muscle/, "Músculo da mastigação que cobre a têmpora. Trabalha ao morder e ao apertar os dentes."],
  [/masseter|^Masseteric/i, "Músculo da mastigação, no canto da mandíbula."],
  [/pterygoid muscle/, "Músculo profundo da mastigação, que move a mandíbula."],
  [/^Frontalis muscle/, "Músculo da testa. Levanta as sobrancelhas."],
  [/^Occipitalis muscle/, "Músculo fino na parte de trás da cabeça."],
  [/^Epicranial aponeurosis/, "Lâmina de tecido firme que cobre o alto da cabeça e liga os músculos da testa e da nuca."],
  [/trapezius/, "Músculo grande que vai da nuca aos ombros."],
  [/^Sternocleidomastoid muscle/, "Músculo do lado do pescoço. Gira e inclina a cabeça."],
  [/(Rectus posterior|Obliquus (inferior|superior) capitis)/, "Pequeno músculo abaixo da base do crânio, que ajusta os movimentos da cabeça."],
  [/^(Splenius|Semispinalis|Spinalis capitis|Longissimus capitis)/, "Músculo da nuca que sustenta e move a cabeça."],
  [/^Trigeminal nerve/, "Principal nervo da sensibilidade do rosto. Divide-se em três ramos."],
  [/^Ophthalmic nerve/, "Primeiro ramo do trigêmeo: sensibilidade da testa e da região dos olhos."],
  [/^Maxillary nerve/, "Segundo ramo do trigêmeo: sensibilidade da maçã do rosto e da arcada de cima."],
  [/mandibular nerve/, "Terceiro ramo do trigêmeo: sensibilidade da mandíbula e movimento da mastigação."],
  [/^Facial nerve/, "Nervo que move os músculos da expressão do rosto."],
  [/^(Greater|Lesser|Third) occipital nerve/, "Leva a sensibilidade da parte de trás da cabeça. Sai da região alta do pescoço."],
  [/^Auriculotemporal nerve/, "Sensibilidade da têmpora e da região à frente da orelha."],
  [/^Supraorbital nerve/, "Sensibilidade da testa e do couro cabeludo, acima dos olhos."],
  [/^Optic nerve/, "Leva a visão do olho ao cérebro."],
  [/^Superficial temporal artery|^Frontal branch of superficial temporal/, "Artéria que passa à frente da orelha e sobe pela têmpora."],
  [/^Middle meningeal artery/, "Artéria que irriga as meninges, por dentro do crânio."],
  [/^Falx cerebri|^Tentorium|^Spinal dura/, "Meninge: membrana firme que envolve e separa partes do sistema nervoso."],
  [/^Sinus of|ethmoid bone|cells of ethmoid/, "Cavidade com ar nos ossos do rosto (seio da face)."]
];
export const descricao = base => LISTA.find(([r]) => r.test(base))?.[1] ?? "";
