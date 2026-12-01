// Ícones do app via Phosphor (@phosphor-icons/react). Este arquivo só dá nomes
// de domínio e um peso padrão. Decorativos: quem usa define o rótulo acessível.
import {
  ArrowClockwise,
  Barbell,
  Binoculars,
  BookOpenText,
  Bird,
  CaretDown,
  CaretLeft,
  CaretRight,
  CaretUp,
  ChatCircleDots,
  Lock,
  MapPin,
  Check,
  FlagCheckered,
  MapTrifold,
  Microphone,
  Medal,
  MusicNotes,
  MusicNotesSimple,
  PencilSimple,
  SealCheck,
  Smiley,
  Sparkle,
  SpeakerHigh,
  SpeakerSlash,
  Star,
  Trophy,
  X,
  type IconWeight,
} from "@phosphor-icons/react";

type IconProps = { className?: string };

/** Props comuns: decorativo (aria-hidden), peso do Phosphor. */
function props(className: string | undefined, weight: IconWeight) {
  return { className, weight, "aria-hidden": true, focusable: false } as const;
}

export function IconSilhueta({ className }: IconProps) {
  return <Bird {...props(className, "fill")} />;
}

export function IconCanto({ className }: IconProps) {
  return <MusicNotes {...props(className, "fill")} />;
}

export function IconPasseio({ className }: IconProps) {
  return <MapTrifold {...props(className, "fill")} />;
}

export function IconAlbum({ className }: IconProps) {
  return <BookOpenText {...props(className, "fill")} />;
}

export function IconVoltar({ className }: IconProps) {
  return <CaretLeft {...props(className, "bold")} />;
}

export function IconAvancar({ className }: IconProps) {
  return <CaretRight {...props(className, "bold")} />;
}

export function IconCerto({ className }: IconProps) {
  return <Check {...props(className, "bold")} />;
}

/** "Quase": balão de pensamento (nada de X vermelho). */
export function IconQuase({ className }: IconProps) {
  return <ChatCircleDots {...props(className, "fill")} />;
}

export function IconRepetir({ className }: IconProps) {
  return <ArrowClockwise {...props(className, "bold")} />;
}

export function IconSom({ className, ligado }: IconProps & { ligado: boolean }) {
  const Componente = ligado ? SpeakerHigh : SpeakerSlash;
  return <Componente {...props(className, "fill")} />;
}

export function IconTitulo({ className }: IconProps) {
  return <Medal {...props(className, "fill")} />;
}

export function IconFechar({ className }: IconProps) {
  return <X {...props(className, "bold")} />;
}

export function IconNova({ className }: IconProps) {
  return <Sparkle {...props(className, "fill")} />;
}

export function IconEstrela({ className, cheia = true }: IconProps & { cheia?: boolean }) {
  return <Star {...props(className, cheia ? "fill" : "bold")} />;
}

/** Setas do D-pad do Passeio. */
export function IconSetaCima({ className }: IconProps) {
  return <CaretUp {...props(className, "bold")} />;
}

export function IconSetaBaixo({ className }: IconProps) {
  return <CaretDown {...props(className, "bold")} />;
}

export function IconRanking({ className }: IconProps) {
  return <Trophy {...props(className, "fill")} />;
}

export function IconTreino({ className }: IconProps) {
  return <Barbell {...props(className, "fill")} />;
}

/** Público "Observador adulto". */
export function IconBinoculo({ className }: IconProps) {
  return <Binoculars {...props(className, "fill")} />;
}

/** Público "Criança". */
export function IconCrianca({ className }: IconProps) {
  return <Smiley {...props(className, "fill")} />;
}

/** Site ainda não jogável ("Em breve"). */
export function IconEmBreve({ className }: IconProps) {
  return <Lock {...props(className, "fill")} />;
}

export function IconEditar({ className }: IconProps) {
  return <PencilSimple {...props(className, "bold")} />;
}

export function IconLocal({ className }: IconProps) {
  return <MapPin {...props(className, "fill")} />;
}

export function IconConquista({ className }: IconProps) {
  return <SealCheck {...props(className, "fill")} />;
}

/** "Encerrar passeio". */
export function IconEncerrar({ className }: IconProps) {
  return <FlagCheckered {...props(className, "fill")} />;
}

export function IconMusica({ className }: IconProps) {
  return <MusicNotesSimple {...props(className, "fill")} />;
}

export function IconNarracao({ className }: IconProps) {
  return <Microphone {...props(className, "fill")} />;
}
