import {
  Component, OnInit, OnDestroy,
  ChangeDetectionStrategy, ChangeDetectorRef,
  signal, computed
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClientModule } from '@angular/common/http';
import { Subject, forkJoin, of } from 'rxjs';
import { catchError, finalize, takeUntil } from 'rxjs/operators';

import { DogApiService } from './services/dog-api.service';
import { ResultCard, HistoryItem, Stats, BreedInfo, Comment } from './models/prediction.model';
import { MetricsComponent } from './metrics/metrics.component';

const BREED_INFO_DB: Record<string, BreedInfo> = {
  default: {
    temperament: 'Leal, amigable, inteligente',
    size: 'Mediano',
    energy: 'Alta',
    lifespan: '10–14 años',
    origin: 'Desconocido',
    description: 'Una raza encantadora con personalidad única. Generalmente sociable y buena con las familias.',
    care: 'Alimentación balanceada acorde a su tamaño. Cepillado regular y visitas periódicas al veterinario. Ejercicio diario moderado.',
  },
  Chihuahua: {
    temperament: 'Audaz, alerta, confiado',
    size: 'Muy pequeño (1–3 kg)',
    energy: 'Moderada',
    lifespan: '12–20 años',
    origin: 'México',
    description: 'El perro más pequeño del mundo pero con una gran personalidad. Extremadamente leal a su dueño.',
    care: 'Porciones pequeñas 2–3 veces al día, preferiblemente croquetas para razas pequeñas. Sensible al frío; usar ropa en invierno. Cepillado semanal. Revisión dental frecuente para evitar enfermedad periodontal.',
  },
  Japanese_spaniel: {
    temperament: 'Elegante, cariñoso, sensible',
    size: 'Pequeño (3–6 kg)',
    energy: 'Baja-moderada',
    lifespan: '10–14 años',
    origin: 'Japón / China',
    description: 'Conocido también como Chin japonés. Perro aristocrático y muy apegado a su familia.',
    care: 'Alimentación para razas pequeñas, 2 veces al día. Cepillado de su pelaje sedoso 3 veces por semana. Evitar temperaturas extremas. Paseos cortos diarios.',
  },
  Maltese_dog: {
    temperament: 'Juguetón, afectuoso, valiente',
    size: 'Muy pequeño (2–4 kg)',
    energy: 'Moderada',
    lifespan: '12–15 años',
    origin: 'Isla de Malta',
    description: 'Perro de compañía por excelencia con pelaje blanco y sedoso. Muy popular en apartamentos.',
    care: 'Cepillado diario para evitar nudos. Baño cada 2–3 semanas. Dos comidas al día de croquetas premium para razas pequeñas. Limpieza regular de la zona ocular para evitar manchas.',
  },
  Pekinese: {
    temperament: 'Seguro, independiente, valiente',
    size: 'Pequeño (3–6 kg)',
    energy: 'Baja',
    lifespan: '12–14 años',
    origin: 'China',
    description: 'Raza imperial china de milenaria historia. Carácter independiente y majestuoso.',
    care: 'Cepillado profundo 3 veces por semana. Dieta para razas pequeñas. Evitar el calor extremo (braquicéfalo). Limpieza diaria de los pliegues faciales.',
  },
  'Shih-Tzu': {
    temperament: 'Cariñoso, juguetón, amistoso',
    size: 'Pequeño (4–8 kg)',
    energy: 'Moderada',
    lifespan: '10–16 años',
    origin: 'China / Tíbet',
    description: 'León de las flores en chino. Perro de compañía ideal para familias y personas mayores.',
    care: 'Cepillado diario; muchos dueños optan por corte corto. Dos comidas al día. Limpiar pliegues y ojos regularmente. Revisión de oídos mensual.',
  },
  Blenheim_spaniel: {
    temperament: 'Alegre, inteligente, gentil',
    size: 'Pequeño (5–8 kg)',
    energy: 'Moderada',
    lifespan: '9–14 años',
    origin: 'Reino Unido',
    description: 'Cavalier King Charles Spaniel en coloración Blenheim. Excelente perro de compañía.',
    care: 'Cepillado 3 veces por semana. Revisión de oídos frecuente (propenso a otitis). Comida para razas pequeñas. Paseos diarios de 30 min.',
  },
  papillon: {
    temperament: 'Amistoso, feliz, alerta',
    size: 'Pequeño (3–5 kg)',
    energy: 'Alta',
    lifespan: '13–15 años',
    origin: 'Francia / Bélgica',
    description: 'Mariposa en francés por sus orejas en forma de alas. Muy inteligente y ágil en agility.',
    care: 'Cepillado 2–3 veces por semana. Ejercicio diario activo pese a su tamaño. Alimentación para razas pequeñas activas. Estimulación mental mediante juegos.',
  },
  toy_terrier: {
    temperament: 'Valiente, vivaz, leal',
    size: 'Muy pequeño (1–3 kg)',
    energy: 'Alta',
    lifespan: '12–15 años',
    origin: 'Reino Unido',
    description: 'Terrier diminuto con gran energía y temperamento valeroso. Ideal para espacios pequeños.',
    care: 'Cepillado semanal mínimo. Paseos cortos pero frecuentes. Dos porciones pequeñas de croquetas al día. Socialización temprana imprescindible.',
  },
  silky_terrier: {
    temperament: 'Amigable, audaz, alegre',
    size: 'Pequeño (4–5 kg)',
    energy: 'Alta',
    lifespan: '12–15 años',
    origin: 'Australia',
    description: 'Terrier australiano sedoso. Enérgico y curioso, con un pelaje largo y brillante.',
    care: 'Cepillado diario del pelaje sedoso. Ejercicio moderado a diario. Alimentación balanceada para razas pequeñas. Revisión dental periódica.',
  },
  Pomeranian: {
    temperament: 'Vivaz, atrevido, extrovertido',
    size: 'Muy pequeño (1–3 kg)',
    energy: 'Alta',
    lifespan: '12–16 años',
    origin: 'Polonia / Alemania',
    description: 'Pequeño en tamaño pero lleno de energía. Su esponjoso pelaje requiere cuidado regular.',
    care: 'Cepillado 3–4 veces por semana. Baño mensual. Dos comidas diarias pequeñas. Propenso a problemas dentales; higiene bucal frecuente. Paseos cortos activos.',
  },
  pug: {
    temperament: 'Encantador, travieso, amistoso',
    size: 'Pequeño (6–9 kg)',
    energy: 'Baja-moderada',
    lifespan: '12–15 años',
    origin: 'China',
    description: 'Perro de compañía con cara arrugada y carácter encantador. Adora la atención humana.',
    care: 'Limpiar pliegues faciales diariamente. Dieta controlada (propenso a obesidad). Evitar calor excesivo (braquicéfalo). Cepillado semanal. Paseos cortos y suaves.',
  },
  affenpinscher: {
    temperament: 'Curioso, bullicioso, terco',
    size: 'Muy pequeño (3–6 kg)',
    energy: 'Moderada',
    lifespan: '12–15 años',
    origin: 'Alemania',
    description: 'Perro mono por su cara expresiva. Pequeño, curioso y con mucho carácter.',
    care: 'Cepillado 2 veces por semana. Porciones pequeñas de alta calidad. Ejercicio diario moderado. Socialización temprana.',
  },
  basenji: {
    temperament: 'Independiente, afectuoso, alerta',
    size: 'Mediano (9–12 kg)',
    energy: 'Alta',
    lifespan: '13–14 años',
    origin: 'África Central',
    description: 'El perro que no ladra. Emite vocalizaciones únicas. Muy limpio e independiente.',
    care: 'Cepillado mínimo (pelaje corto). Ejercicio intenso diario; muy ágil. Dieta balanceada para razas medianas. Vallado seguro (trepador excepcional).',
  },
  miniature_pinscher: {
    temperament: 'Audaz, energético, orgulloso',
    size: 'Pequeño (4–6 kg)',
    energy: 'Alta',
    lifespan: '12–16 años',
    origin: 'Alemania',
    description: 'El rey de los juguetes. Pequeño con gran actitud y energía desbordante.',
    care: 'Cepillado semanal mínimo. Dos comidas diarias pequeñas. Mucho ejercicio pese a su tamaño. Estimulación mental con juguetes interactivos.',
  },

  // ── Lebreles / Sabuesos ──────────────────────────────────────────────────
  Rhodesian_ridgeback: {
    temperament: 'Leal, digno, reservado con extraños',
    size: 'Grande (29–41 kg)',
    energy: 'Alta',
    lifespan: '10–12 años',
    origin: 'Zimbabwe / Sudáfrica',
    description: 'Perro de caza africano conocido por la línea de pelo invertido en su lomo. Guardián y compañero fiel.',
    care: 'Alimentación abundante para razas grandes activas. Ejercicio intenso diario (carrera o senderismo). Cepillado semanal. Socialización desde cachorro imprescindible.',
  },
  Afghan_hound: {
    temperament: 'Independiente, dignificado, cariñoso',
    size: 'Grande (23–27 kg)',
    energy: 'Alta',
    lifespan: '12–14 años',
    origin: 'Afganistán',
    description: 'Una de las razas más antiguas y elegantes. Su largo pelaje sedoso requiere mantenimiento considerable.',
    care: 'Cepillado diario extenso. Baño semanal. Dieta rica en proteínas. Ejercicio intenso en espacios amplios. Correa siempre (instinto de caza elevado).',
  },
  basset: {
    temperament: 'Paciente, dócil, obstinado',
    size: 'Mediano-grande (20–35 kg)',
    energy: 'Baja-moderada',
    lifespan: '10–12 años',
    origin: 'Francia',
    description: 'Nariz excepcional y orejas largas. Tranquilo en casa pero terco al entrenar.',
    care: 'Control de peso estricto. Limpieza de orejas semanal (propensas a infecciones). Cepillado semanal. Paseos diarios moderados.',
  },
  beagle: {
    temperament: 'Amigable, curioso, alegre',
    size: 'Mediano (9–11 kg)',
    energy: 'Alta',
    lifespan: '12–15 años',
    origin: 'Inglaterra',
    description: 'Nariz increíblemente potente. Le encanta explorar y puede ser un poco terco al entrenarlo.',
    care: 'Control de ingesta (propenso a obesidad). Ejercicio diario obligatorio. Cepillado semanal. Revisión de oídos frecuente. Vallado seguro (escapista nato).',
  },
  bloodhound: {
    temperament: 'Amable, curioso, tenaz',
    size: 'Grande (36–50 kg)',
    energy: 'Moderada',
    lifespan: '10–12 años',
    origin: 'Bélgica / Reino Unido',
    description: 'La mejor nariz del reino animal. Especialista en rastreo, usado por fuerzas de seguridad.',
    care: 'Limpieza frecuente de pliegues y orejas largas. Dieta alta en proteínas. Ejercicio moderado a diario. Baño regular (tendencia a olor fuerte).',
  },
  bluetick: {
    temperament: 'Amigable, incansable, inteligente',
    size: 'Grande (20–36 kg)',
    energy: 'Alta',
    lifespan: '11–12 años',
    origin: 'Estados Unidos',
    description: 'Coonhound de pelaje azul jaspeado. Excelente rastreador nocturno.',
    care: 'Ejercicio intenso diario. Cepillado semanal. Alimentación alta en proteínas. Revisión de oídos. Entrenamiento firme desde cachorro.',
  },
  'black-and-tan_coonhound': {
    temperament: 'Amistoso, trabajador, valiente',
    size: 'Grande (23–34 kg)',
    energy: 'Alta',
    lifespan: '10–12 años',
    origin: 'Estados Unidos',
    description: 'Sabueso rastreador especializado en mapaches. De pelaje negro y fuego característico.',
    care: 'Ejercicio abundante. Limpieza de orejas colgantes semanalmente. Dieta balanceada para razas grandes. Correa o vallado seguro.',
  },
  Walker_hound: {
    temperament: 'Inteligente, valiente, encantador',
    size: 'Grande (20–30 kg)',
    energy: 'Alta',
    lifespan: '12–13 años',
    origin: 'Estados Unidos',
    description: 'Treeing Walker Coonhound. Excelente perro de caza con gran velocidad.',
    care: 'Ejercicio vigoroso diario. Cepillado semanal. Alimentación rica en proteínas. Revisión de oídos frecuente.',
  },
  English_foxhound: {
    temperament: 'Amistoso, activo, sociable',
    size: 'Grande (25–34 kg)',
    energy: 'Muy alta',
    lifespan: '10–13 años',
    origin: 'Inglaterra',
    description: 'Raza de caza en jauría. Sociable con otros perros y con gran resistencia física.',
    care: 'Ejercicio muy intenso diario. Cepillado semanal. Dieta para razas grandes activas. Socialización con otros perros.',
  },
  redbone: {
    temperament: 'Apacible, ávido, leal',
    size: 'Grande (20–32 kg)',
    energy: 'Alta',
    lifespan: '11–12 años',
    origin: 'Estados Unidos',
    description: 'Coonhound de bello pelaje rojo. Perseverante rastreador de olores.',
    care: 'Ejercicio diario intenso. Cepillado semanal. Revisión de orejas. Alimentación balanceada para razas grandes activas.',
  },
  borzoi: {
    temperament: 'Respetuoso, fiel, independiente',
    size: 'Grande (25–47 kg)',
    energy: 'Moderada',
    lifespan: '10–12 años',
    origin: 'Rusia',
    description: 'Lebrel ruso de gran elegancia. Velocísimo en carrera pero tranquilo en casa.',
    care: 'Cepillado frecuente del pelaje largo. Nunca soltarlo sin vallado seguro. Dieta alta en proteínas de calidad. Ejercicio explosivo en espacios amplios.',
  },
  Irish_wolfhound: {
    temperament: 'Gentil, leal, tranquilo',
    size: 'Muy grande (48–68 kg)',
    energy: 'Moderada',
    lifespan: '6–10 años',
    origin: 'Irlanda',
    description: 'El perro más alto del mundo. Gentil gigante con carácter apacible y nobleza innata.',
    care: 'Dieta especial para razas gigantes (prevenir torsión gástrica). Ejercicio moderado. Cepillado semanal del pelo áspero. Espacio amplio necesario.',
  },
  Italian_greyhound: {
    temperament: 'Afectuoso, ágil, sensitivo',
    size: 'Pequeño (3–5 kg)',
    energy: 'Moderada-alta',
    lifespan: '13–15 años',
    origin: 'Italia',
    description: 'Versión miniatura del galgo. Elegante y sensible, adora el calor y el contacto humano.',
    care: 'Sensible al frío; usar ropa en invierno. Cepillado mínimo (pelaje corto). Dieta para razas pequeñas. Ejercicio en zonas valladas seguras.',
  },
  whippet: {
    temperament: 'Cariñoso, juguetón, tranquilo',
    size: 'Mediano (12–20 kg)',
    energy: 'Alta (en ráfagas)',
    lifespan: '12–15 años',
    origin: 'Inglaterra',
    description: 'Lebrel mediano. Explosivo en carrera pero increíblemente tranquilo en casa.',
    care: 'Ejercicio diario en espacios amplios. Cepillado mínimo. Protección contra el frío. Dieta de calidad para razas medianas activas.',
  },
  Ibizan_hound: {
    temperament: 'Activo, amigable, independiente',
    size: 'Grande (19–29 kg)',
    energy: 'Alta',
    lifespan: '11–14 años',
    origin: 'Ibiza, España',
    description: 'Lebrel ibicenco de aspecto antiguo. Ágil trepador y cazador instintivo.',
    care: 'Vallado alto (trepa y salta). Ejercicio intenso diario. Cepillado semanal. Alimentación para razas grandes activas.',
  },
  Norwegian_elkhound: {
    temperament: 'Leal, confiado, enérgico',
    size: 'Mediano (20–27 kg)',
    energy: 'Alta',
    lifespan: '12–15 años',
    origin: 'Noruega',
    description: 'Perro vikingo de caza mayor. Resistente al frío extremo.',
    care: 'Cepillado abundante (doble capa). Ejercicio intenso diario. Buena tolerancia al frío. Dieta rica en proteínas.',
  },
  otterhound: {
    temperament: 'Jovial, terco, amistoso',
    size: 'Grande (30–52 kg)',
    energy: 'Alta',
    lifespan: '10–13 años',
    origin: 'Reino Unido',
    description: 'Raza rara de caza en agua. Pelaje áspero impermeable y olfato excepcional.',
    care: 'Cepillado del pelaje áspero 2 veces por semana. Ejercicio intenso incluyendo natación. Dieta balanceada para razas grandes.',
  },
  Saluki: {
    temperament: 'Reservado, leal, gentil',
    size: 'Grande (16–29 kg)',
    energy: 'Alta (en ráfagas)',
    lifespan: '12–14 años',
    origin: 'Oriente Medio',
    description: 'Uno de los perros más antiguos del mundo. Lebrel del desierto de gran elegancia.',
    care: 'Vallado alto y seguro. Ejercicio en espacios abiertos. Cepillado suave semanal. Dieta ligera de calidad.',
  },
  Scottish_deerhound: {
    temperament: 'Gentil, digno, amistoso',
    size: 'Muy grande (34–50 kg)',
    energy: 'Moderada',
    lifespan: '8–11 años',
    origin: 'Escocia',
    description: 'Galgo escocés de gran tamaño. Cazador de ciervos, ahora compañero noble.',
    care: 'Espacio amplio necesario. Ejercicio moderado-intenso. Cepillado del pelaje áspero semanal. Dieta especial razas gigantes.',
  },
  Weimaraner: {
    temperament: 'Amistoso, temerario, obediente',
    size: 'Grande (23–40 kg)',
    energy: 'Muy alta',
    lifespan: '10–13 años',
    origin: 'Alemania',
    description: 'El fantasma gris. Perro de caza polivalente de pelaje plateado inconfundible.',
    care: 'Ejercicio muy intenso obligatorio. Cepillado mínimo (pelaje corto). Dieta alta en proteínas. Estimulación mental constante; sufre ansiedad por separación.',
  },

  // ── Terriers ─────────────────────────────────────────────────────────────
  Staffordshire_bullterrier: {
    temperament: 'Valiente, tenaz, afectuoso',
    size: 'Mediano (11–17 kg)',
    energy: 'Alta',
    lifespan: '12–14 años',
    origin: 'Reino Unido',
    description: 'Pequeño pero musculoso. Increíblemente cariñoso con los niños; conocido como niñero.',
    care: 'Ejercicio diario intenso. Cepillado semanal. Socialización temprana con otros perros. Alimentación balanceada para razas medianas musculosas.',
  },
  American_Staffordshire_terrier: {
    temperament: 'Confiado, amistoso, leal',
    size: 'Grande (25–30 kg)',
    energy: 'Alta',
    lifespan: '12–16 años',
    origin: 'Estados Unidos',
    description: 'Versión americana del Staffordshire. Atlético y muy leal a su familia.',
    care: 'Ejercicio intenso diario. Dieta alta en proteínas para mantener la musculatura. Cepillado semanal. Socialización temprana fundamental.',
  },
  Bedlington_terrier: {
    temperament: 'Valiente, afectuoso, inteligente',
    size: 'Mediano (8–11 kg)',
    energy: 'Alta',
    lifespan: '14–16 años',
    origin: 'Reino Unido',
    description: 'Parecido a un cordero pero con carácter de terrier. Rápido y valiente.',
    care: 'Pelaje especial que requiere esquilado profesional. Ejercicio diario activo. Dieta de calidad para razas medianas.',
  },
  Border_terrier: {
    temperament: 'Afectuoso, enérgico, obediente',
    size: 'Pequeño (5–7 kg)',
    energy: 'Alta',
    lifespan: '12–15 años',
    origin: 'Frontera angloscotesa',
    description: 'Terrier resistente y trabajador. Excelente compañero para personas activas.',
    care: 'Cepillado del pelaje áspero 2 veces por semana. Ejercicio activo diario. Alimentación para razas pequeñas activas.',
  },
  Kerry_blue_terrier: {
    temperament: 'Enérgico, leal, tenaz',
    size: 'Mediano (15–18 kg)',
    energy: 'Alta',
    lifespan: '13–15 años',
    origin: 'Irlanda',
    description: 'Terrier irlandés de pelaje ondulado azulado. Valiente guardián y compañero activo.',
    care: 'Esquilado profesional cada 6–8 semanas. Ejercicio diario intenso. Dieta balanceada para razas medianas.',
  },
  Irish_terrier: {
    temperament: 'Intrépido, valiente, leal',
    size: 'Mediano (11–12 kg)',
    energy: 'Alta',
    lifespan: '13–15 años',
    origin: 'Irlanda',
    description: 'El terrier rojo irlandés. Combina valentía con una fuerte lealtad familiar.',
    care: 'Cepillado del pelaje áspero 2–3 veces semana. Ejercicio diario. Socialización con otros perros.',
  },
  Norfolk_terrier: {
    temperament: 'Confiado, afectuoso, valiente',
    size: 'Pequeño (5–6 kg)',
    energy: 'Alta',
    lifespan: '12–16 años',
    origin: 'Reino Unido',
    description: 'El más pequeño de los terriers trabajadores. Orejas caídas que lo diferencian del Norwich.',
    care: 'Cepillado semanal del pelaje áspero. Dos comidas pequeñas al día. Ejercicio activo diario.',
  },
  Norwich_terrier: {
    temperament: 'Afectuoso, enérgico, valiente',
    size: 'Pequeño (5–6 kg)',
    energy: 'Alta',
    lifespan: '12–15 años',
    origin: 'Reino Unido',
    description: 'Idéntico al Norfolk salvo por las orejas erguidas. Uno de los terriers más pequeños.',
    care: 'Cepillado semanal. Paseos activos diarios. Estimulación mental mediante juegos de olfato.',
  },
  Yorkshire_terrier: {
    temperament: 'Audaz, confiado, inteligente',
    size: 'Muy pequeño (2–3 kg)',
    energy: 'Moderada-alta',
    lifespan: '11–15 años',
    origin: 'Yorkshire, Inglaterra',
    description: 'El terrier más popular como mascota. Pelaje largo y sedoso de color azul y fuego.',
    care: 'Cepillado diario o corte regular. Alimentación para razas muy pequeñas. Higiene dental frecuente. Protección ante el frío.',
  },
  'wire-haired_fox_terrier': {
    temperament: 'Vivaz, curioso, alerta',
    size: 'Mediano (7–9 kg)',
    energy: 'Alta',
    lifespan: '13–14 años',
    origin: 'Inglaterra',
    description: 'Fox Terrier de pelo duro. Enérgico, cazador innato y muy expresivo.',
    care: 'Cepillado del pelaje áspero 2 veces semana. Esquilado 2–3 veces al año. Ejercicio activo diario. Estimulación mental constante.',
  },
  Lakeland_terrier: {
    temperament: 'Confiado, animado, amistoso',
    size: 'Pequeño (7–8 kg)',
    energy: 'Alta',
    lifespan: '12–15 años',
    origin: 'Lake District, Inglaterra',
    description: 'Terrier del distrito de los lagos. Ágil y valiente, original cazador de zorros.',
    care: 'Esquilado profesional. Ejercicio diario activo. Alimentación de calidad para razas pequeñas.',
  },
  Sealyham_terrier: {
    temperament: 'Amigable, curioso, calmado',
    size: 'Pequeño (8–9 kg)',
    energy: 'Moderada',
    lifespan: '12–14 años',
    origin: 'Gales',
    description: 'Terrier blanco y robusto. Más tranquilo que muchos terriers, buen perro de compañía.',
    care: 'Cepillado 2 veces semana. Pelaje necesita mantenimiento profesional. Paseos moderados diarios.',
  },
  Airedale: {
    temperament: 'Valiente, amigable, confiado',
    size: 'Grande (20–29 kg)',
    energy: 'Alta',
    lifespan: '11–14 años',
    origin: 'Valle del Aire, Inglaterra',
    description: 'El rey de los terriers; el más grande. Versátil, inteligente y excelente guardián.',
    care: 'Esquilado profesional cada 8–12 semanas. Ejercicio intenso diario. Dieta para razas grandes activas. Entrenamiento firme.',
  },
  cairn: {
    temperament: 'Animado, valiente, curioso',
    size: 'Pequeño (6–8 kg)',
    energy: 'Moderada-alta',
    lifespan: '12–15 años',
    origin: 'Escocia (Highlands)',
    description: 'Uno de los terriers más antiguos de Escocia. La raza de Toto en El Mago de Oz.',
    care: 'Cepillado del pelaje áspero 2 veces semana. Paseos activos diarios. Estimulación mental. Dos comidas pequeñas al día.',
  },
  Australian_terrier: {
    temperament: 'Enérgico, alerta, leal',
    size: 'Pequeño (5–7 kg)',
    energy: 'Alta',
    lifespan: '11–15 años',
    origin: 'Australia',
    description: 'Terrier resistente y adaptable desarrollado en Australia. Excelente perro de compañía y guardián.',
    care: 'Cepillado 2 veces semana. Paseos activos diarios. Alimentación de calidad para razas pequeñas activas.',
  },
  Dandie_Dinmont: {
    temperament: 'Independiente, inteligente, afectuoso',
    size: 'Pequeño (8–11 kg)',
    energy: 'Moderada',
    lifespan: '12–15 años',
    origin: 'Frontera angloscotesa',
    description: 'Terrier de cuerpo largo y cabeza redondeada con penacho. Raza poco común con mucha personalidad.',
    care: 'Cepillado regular del pelaje mixto. Paseos moderados diarios. Estimulación mental. Alimentación para razas pequeñas.',
  },
  Boston_bull: {
    temperament: 'Amigable, vivo, inteligente',
    size: 'Pequeño-mediano (5–11 kg)',
    energy: 'Moderada',
    lifespan: '13–15 años',
    origin: 'Estados Unidos',
    description: 'El caballero americano. Compacto y elegante, excelente para la vida en ciudad.',
    care: 'Limpieza de pliegues faciales. Dieta controlada (propenso a gases y obesidad). Paseos moderados. Proteger del calor (braquicéfalo).',
  },
  miniature_schnauzer: {
    temperament: 'Amistoso, inteligente, obediente',
    size: 'Pequeño (5–9 kg)',
    energy: 'Alta',
    lifespan: '12–15 años',
    origin: 'Alemania',
    description: 'El schnauzer más popular. Alegre, listo y muy sociable con la familia.',
    care: 'Esquilado profesional cada 8 semanas. Cepillado frecuente. Ejercicio activo diario. Dieta controlada (propenso a pancreatitis).',
  },
  giant_schnauzer: {
    temperament: 'Leal, inteligente, dominante',
    size: 'Grande (25–48 kg)',
    energy: 'Muy alta',
    lifespan: '10–12 años',
    origin: 'Alemania',
    description: 'Versión grande del schnauzer. Trabajador nato usado como perro policía y guardián.',
    care: 'Ejercicio muy intenso obligatorio. Esquilado regular. Dieta abundante para razas grandes activas. Entrenamiento profesional recomendado.',
  },
  standard_schnauzer: {
    temperament: 'Animado, inteligente, leal',
    size: 'Mediano (14–20 kg)',
    energy: 'Alta',
    lifespan: '13–16 años',
    origin: 'Alemania',
    description: 'El schnauzer original. Equilibrado entre el miniatura y el gigante en tamaño y carácter.',
    care: 'Esquilado cada 8–10 semanas. Ejercicio diario moderado-intenso. Dieta balanceada. Estimulación mental.',
  },
  Scotch_terrier: {
    temperament: 'Independiente, seguro, sensible',
    size: 'Pequeño (8–10 kg)',
    energy: 'Moderada',
    lifespan: '11–13 años',
    origin: 'Escocia',
    description: 'El Scottish Terrier o Scottie. Carácter fuerte e independiente. Icono cultural escocés.',
    care: 'Cepillado del pelaje áspero 2 veces semana. Paseos moderados diarios. Dieta de calidad para razas pequeñas. Mente fuerte; entrenamiento con paciencia.',
  },
  Tibetan_terrier: {
    temperament: 'Sensible, leal, reservado',
    size: 'Mediano (8–14 kg)',
    energy: 'Moderada',
    lifespan: '15–16 años',
    origin: 'Tíbet',
    description: 'No es un terrier real. Perro de compañía de los monasterios tibetanos. Largo pelaje protector.',
    care: 'Cepillado abundante del doble pelaje. Ejercicio moderado diario. Dieta balanceada para su tamaño.',
  },
  'soft-coated_wheaten_terrier': {
    temperament: 'Animado, afectuoso, seguro',
    size: 'Mediano (14–20 kg)',
    energy: 'Alta',
    lifespan: '12–15 años',
    origin: 'Irlanda',
    description: 'Terrier irlandés de pelaje sedoso trigo. Exuberante y muy familiar.',
    care: 'Cepillado frecuente (enreda). Esquilado cada 8–12 semanas. Dieta controlada (sensibilidad digestiva frecuente). Ejercicio diario intenso.',
  },
  West_Highland_white_terrier: {
    temperament: 'Seguro, divertido, independiente',
    size: 'Pequeño (6–10 kg)',
    energy: 'Alta',
    lifespan: '12–16 años',
    origin: 'Escocia',
    description: 'El Westie. Uno de los terriers blancos más populares. Activo y lleno de personalidad.',
    care: 'Cepillado del pelaje áspero 2–3 veces semana. Ejercicio diario activo. Revisión de piel (propenso a dermatitis). Alimentación de calidad.',
  },
  Lhasa: {
    temperament: 'Chistoso, assertivo, listo',
    size: 'Pequeño (5–8 kg)',
    energy: 'Moderada',
    lifespan: '12–15 años',
    origin: 'Tíbet',
    description: 'Guardián de los palacios tibetanos. Pelo largo y espeso que cae sobre los ojos.',
    care: 'Cepillado diario del pelaje largo. Limpieza ocular frecuente. Dos comidas pequeñas al día. Paseos moderados.',
  },

  // ── Retrievers / Setters / Spaniels ──────────────────────────────────────
  'flat-coated_retriever': {
    temperament: 'Optimista, enérgico, amistoso',
    size: 'Grande (25–36 kg)',
    energy: 'Alta',
    lifespan: '8–14 años',
    origin: 'Reino Unido',
    description: 'Retriever de pelo liso. Eterno cachorro por su actitud alegre y juguetona.',
    care: 'Ejercicio intenso diario. Cepillado semanal. Revisión veterinaria periódica (propenso a tumores). Dieta alta en proteínas.',
  },
  'curly-coated_retriever': {
    temperament: 'Confiado, inteligente, seguro',
    size: 'Grande (23–41 kg)',
    energy: 'Alta',
    lifespan: '10–12 años',
    origin: 'Reino Unido',
    description: 'Retriever de pelo rizado. El más independiente de los retrievers y excelente nadador.',
    care: 'Cepillado mínimo del rizo (no cepillar en seco). Baño ocasional. Ejercicio intenso. Dieta para razas grandes activas.',
  },
  golden_retriever: {
    temperament: 'Amigable, confiable, digno de confianza',
    size: 'Grande (25–34 kg)',
    energy: 'Alta',
    lifespan: '10–12 años',
    origin: 'Escocia',
    description: 'Una de las razas más populares del mundo. Ideal para familias con niños por su paciencia y dulzura.',
    care: 'Cepillado 2–3 veces por semana. Baño mensual. Ejercicio diario de al menos 1 hora. Revisión articular (propenso a displasia de cadera). Dieta balanceada.',
  },
  Labrador_retriever: {
    temperament: 'Amistoso, activo, confiable',
    size: 'Grande (25–36 kg)',
    energy: 'Muy alta',
    lifespan: '10–12 años',
    origin: 'Canadá',
    description: 'El perro de familia por excelencia. Adora el agua y es excelente para personas activas.',
    care: 'Control de peso estricto (propenso a obesidad). Ejercicio abundante. Cepillado semanal. Revisión de oídos. Dieta de calidad para razas grandes activas.',
  },
  Chesapeake_Bay_retriever: {
    temperament: 'Afectuoso, trabajador, dominante',
    size: 'Grande (25–36 kg)',
    energy: 'Alta',
    lifespan: '10–13 años',
    origin: 'Estados Unidos',
    description: 'Retriever acuático del Chesapeake. Pelaje impermeable y temperamento más independiente.',
    care: 'Ejercicio intenso con acceso al agua idealmente. Cepillado semanal. Dieta rica en proteínas. Entrenamiento consistente.',
  },
  'German_short-haired_pointer': {
    temperament: 'Amistoso, inteligente, dispuesto',
    size: 'Grande (20–32 kg)',
    energy: 'Muy alta',
    lifespan: '12–14 años',
    origin: 'Alemania',
    description: 'Perro de caza polivalente. Extremadamente activo y necesita mucho ejercicio mental y físico.',
    care: 'Ejercicio muy intenso (mínimo 2 horas diarias). Cepillado semanal. Estimulación mental constante. Dieta alta en proteínas.',
  },
  vizsla: {
    temperament: 'Afectuoso, enérgico, leal',
    size: 'Grande (18–29 kg)',
    energy: 'Muy alta',
    lifespan: '12–15 años',
    origin: 'Hungría',
    description: 'Pointer húngaro dorado. Muy apegado a su familia; sufre si está solo mucho tiempo.',
    care: 'Ejercicio intenso diario. Cepillado mínimo (pelaje corto). Dieta alta en proteínas. No tolera el aislamiento.',
  },
  English_setter: {
    temperament: 'Gentil, amistoso, activo',
    size: 'Grande (20–36 kg)',
    energy: 'Alta',
    lifespan: '11–15 años',
    origin: 'Inglaterra',
    description: 'Setter de pelaje sedoso jaspeado. Elegante cazador y compañero dócil.',
    care: 'Cepillado del pelaje largo semanal. Ejercicio intenso diario. Revisión de oídos. Dieta balanceada.',
  },
  Irish_setter: {
    temperament: 'Vivaz, enérgico, impulsivo',
    size: 'Grande (24–32 kg)',
    energy: 'Muy alta',
    lifespan: '11–15 años',
    origin: 'Irlanda',
    description: 'Setter rojo caoba. Exuberante y lleno de vida. Necesita mucho espacio.',
    care: 'Ejercicio muy intenso. Cepillado del pelaje sedoso rojo 2–3 veces semana. Dieta de calidad. Entrenamiento con paciencia (mente activa).',
  },
  Gordon_setter: {
    temperament: 'Interesado, leal, confiable',
    size: 'Grande (20–36 kg)',
    energy: 'Alta',
    lifespan: '10–12 años',
    origin: 'Escocia',
    description: 'Setter negro y fuego. El más robusto y resistente de los setters.',
    care: 'Ejercicio intenso diario. Cepillado semanal. Dieta para razas grandes activas. Estimulación mental.',
  },
  Brittany_spaniel: {
    temperament: 'Ágil, adaptable, animoso',
    size: 'Mediano (14–20 kg)',
    energy: 'Alta',
    lifespan: '12–14 años',
    origin: 'Francia',
    description: 'Spaniel bretonés. Excelente perro de caza ligero y versátil, también gran compañero familiar.',
    care: 'Ejercicio intenso diario. Cepillado semanal. Revisión de oídos. Dieta balanceada para razas medianas activas.',
  },
  clumber: {
    temperament: 'Tranquilo, leal, amistoso',
    size: 'Grande (25–38 kg)',
    energy: 'Baja-moderada',
    lifespan: '10–12 años',
    origin: 'Francia / Reino Unido',
    description: 'El más pesado de los spaniels. Tranquilo y metódico en el campo.',
    care: 'Limpieza de pliegues faciales y orejas. Control de peso. Cepillado semanal. Paseos moderados.',
  },
  English_springer: {
    temperament: 'Amistoso, activo, obediente',
    size: 'Mediano (18–25 kg)',
    energy: 'Alta',
    lifespan: '12–14 años',
    origin: 'Reino Unido',
    description: 'Spaniel cobrador por excelencia. Enérgico e inteligente, excelente en obediencia.',
    care: 'Ejercicio intenso diario. Cepillado semanal del pelaje ondulado. Revisión de oídos frecuente. Dieta balanceada.',
  },
  Welsh_springer_spaniel: {
    temperament: 'Amistoso, activo, leal',
    size: 'Mediano (16–20 kg)',
    energy: 'Alta',
    lifespan: '12–15 años',
    origin: 'Gales',
    description: 'Spaniel rojo y blanco de Gales. Robusto cobrador de campo y compañero familiar.',
    care: 'Ejercicio diario. Cepillado semanal. Limpieza de oídos. Dieta para razas medianas activas.',
  },
  cocker_spaniel: {
    temperament: 'Alegre, amoroso, gentil',
    size: 'Mediano (9–14 kg)',
    energy: 'Moderada-alta',
    lifespan: '12–15 años',
    origin: 'Reino Unido / EE.UU.',
    description: 'Una de las razas más queridas. Ojos expresivos y orejas caídas. Excelente con niños.',
    care: 'Cepillado frecuente del pelaje largo ondulado. Limpieza de oídos semanal imprescindible. Ejercicio moderado diario. Dieta de calidad.',
  },
  Sussex_spaniel: {
    temperament: 'Amigable, tranquilo, afectuoso',
    size: 'Mediano (16–20 kg)',
    energy: 'Moderada',
    lifespan: '11–13 años',
    origin: 'Sussex, Inglaterra',
    description: 'Spaniel dorado rojizo de movimiento balanceado. Raza poco común con gran carácter.',
    care: 'Cepillado semanal. Revisión de oídos. Paseos moderados. Dieta balanceada.',
  },
  Irish_water_spaniel: {
    temperament: 'Valiente, enérgico, payaso',
    size: 'Grande (20–30 kg)',
    energy: 'Alta',
    lifespan: '10–12 años',
    origin: 'Irlanda',
    description: 'El más grande de los spaniels. Pelaje rizado marrón e instinto acuático excepcional.',
    care: 'Ejercicio intenso con acceso al agua. Cepillado del rizo cada 2 semanas. Dieta para razas grandes activas.',
  },

  // ── Pastores / Perros de trabajo ─────────────────────────────────────────
  kuvasz: {
    temperament: 'Leal, valiente, impaciente',
    size: 'Grande (32–52 kg)',
    energy: 'Moderada-alta',
    lifespan: '10–12 años',
    origin: 'Hungría / Tíbet',
    description: 'Perro guardián blanco de los pastores húngaros. Independiente y protector.',
    care: 'Cepillado del pelaje blanco abundante 2–3 veces semana. Espacio amplio necesario. Dieta para razas grandes. Socialización temprana.',
  },
  schipperke: {
    temperament: 'Curioso, enérgico, confiado',
    size: 'Pequeño (3–9 kg)',
    energy: 'Alta',
    lifespan: '13–15 años',
    origin: 'Bélgica',
    description: 'Pequeño guardián belga sin cola. Curioso, veloz y excelente cazador de roedores.',
    care: 'Cepillado semanal del pelaje negro. Ejercicio activo diario. Estimulación mental constante. Dieta para razas pequeñas.',
  },
  groenendael: {
    temperament: 'Inteligente, enérgico, alerta',
    size: 'Grande (20–30 kg)',
    energy: 'Muy alta',
    lifespan: '10–12 años',
    origin: 'Bélgica',
    description: 'Pastor belga de pelaje negro largo. Uno de los cuatro tipos de pastor belga.',
    care: 'Cepillado abundante. Ejercicio muy intenso. Estimulación mental. Dieta para razas grandes activas.',
  },
  malinois: {
    temperament: 'Seguro, inteligente, trabajador',
    size: 'Grande (22–34 kg)',
    energy: 'Muy alta',
    lifespan: '14–16 años',
    origin: 'Bélgica',
    description: 'Pastor belga malinois. El favorito de ejércitos y policías por su capacidad de trabajo.',
    care: 'Ejercicio muy intenso (2–3 h diarias). Estimulación mental extrema. Cepillado semanal. Entrenamiento profesional recomendado. No apto para novatos.',
  },
  briard: {
    temperament: 'Leal, inteligente, obediente',
    size: 'Grande (23–41 kg)',
    energy: 'Alta',
    lifespan: '10–12 años',
    origin: 'Francia',
    description: 'Pastor francés de largo pelaje ondulado. Histórico perro de guerra y pastoreo.',
    care: 'Cepillado profundo del pelaje largo varios días a la semana. Ejercicio intenso. Estimulación mental. Dieta para razas grandes.',
  },
  kelpie: {
    temperament: 'Enérgico, alerta, leal',
    size: 'Mediano (11–20 kg)',
    energy: 'Muy alta',
    lifespan: '10–15 años',
    origin: 'Australia',
    description: 'Perro de pastoreo australiano. Incansable trabajador con capacidad atlética extraordinaria.',
    care: 'Ejercicio muy intenso. Estimulación mental constante. Cepillado semanal. No apto para vida sedentaria.',
  },
  komondor: {
    temperament: 'Leal, valiente, independiente',
    size: 'Muy grande (36–61 kg)',
    energy: 'Moderada',
    lifespan: '10–12 años',
    origin: 'Hungría',
    description: 'Guardián de rebaños de aspecto inconfundible con su pelaje en trenzas (cordelado).',
    care: 'Mantenimiento del pelaje cordelado especializado. Baño y secado largos. Espacio amplio. Socialización temprana.',
  },
  Old_English_sheepdog: {
    temperament: 'Adaptable, gentil, inteligente',
    size: 'Grande (27–45 kg)',
    energy: 'Alta',
    lifespan: '10–12 años',
    origin: 'Reino Unido',
    description: 'El Bobtail. Pelaje gris y blanco exuberante. Famoso perro de anuncios y películas.',
    care: 'Cepillado intenso diario para evitar nudos. Baño mensual. Ejercicio activo diario. Dieta para razas grandes.',
  },
  Shetland_sheepdog: {
    temperament: 'Cariñoso, leal, enérgico',
    size: 'Mediano (6–12 kg)',
    energy: 'Alta',
    lifespan: '12–13 años',
    origin: 'Islas Shetland, Escocia',
    description: 'El Sheltie. Collie en miniatura. Excelente en agility y obediencia.',
    care: 'Cepillado del doble pelaje 2–3 veces semana. Ejercicio activo diario. Estimulación mental. Dieta para razas medianas.',
  },
  collie: {
    temperament: 'Leal, grácil, amistoso',
    size: 'Grande (18–34 kg)',
    energy: 'Alta',
    lifespan: '14–16 años',
    origin: 'Escocia',
    description: 'Inmortalizado por Lassie. Extraordinario perro de pastoreo y compañía familiar.',
    care: 'Cepillado profundo 2–3 veces semana. Ejercicio diario. Sensible a ciertos medicamentos (gen MDR1). Revisión veterinaria regular.',
  },
  Border_collie: {
    temperament: 'Tenaz, enérgico, inteligente',
    size: 'Mediano (14–20 kg)',
    energy: 'Muy alta',
    lifespan: '10–17 años',
    origin: 'Frontera angloscotesa',
    description: 'Considerado el perro más inteligente del mundo. Necesita trabajo mental y físico constante.',
    care: 'Ejercicio muy intenso (mínimo 2 horas). Estimulación mental diaria obligatoria. Cepillado semanal. No apto para vida sedentaria.',
  },
  Bouvier_des_Flandres: {
    temperament: 'Racional, tranquilo, leal',
    size: 'Grande (27–40 kg)',
    energy: 'Alta',
    lifespan: '10–12 años',
    origin: 'Flandes, Bélgica',
    description: 'Perro de trabajo flamenco. Polivalente: pastoreo, guardia, rastreo y servicio.',
    care: 'Cepillado del pelaje áspero 2 veces semana. Ejercicio intenso. Entrenamiento riguroso. Dieta abundante.',
  },
  Rottweiler: {
    temperament: 'Seguro, tranquilo, valiente',
    size: 'Grande (35–60 kg)',
    energy: 'Alta',
    lifespan: '8–10 años',
    origin: 'Alemania',
    description: 'Guardián y perro de trabajo por excelencia. Leal y protector con su familia.',
    care: 'Socialización y entrenamiento desde cachorro fundamentales. Ejercicio intenso diario. Dieta de calidad para razas grandes. Revisiones articulares (displasia).',
  },
  German_shepherd: {
    temperament: 'Inteligente, valiente, leal',
    size: 'Grande (22–40 kg)',
    energy: 'Muy alta',
    lifespan: '9–13 años',
    origin: 'Alemania',
    description: 'Versátil y trabajador, excelente como perro policía, guía o de servicio.',
    care: 'Ejercicio intenso diario. Cepillado frecuente (muda abundante). Estimulación mental. Revisión de cadera (displasia). Entrenamiento consistente.',
  },
  Doberman: {
    temperament: 'Leal, alerta, valiente',
    size: 'Grande (27–45 kg)',
    energy: 'Alta',
    lifespan: '10–13 años',
    origin: 'Alemania',
    description: 'Guardián elegante y atlético. Muy leal a su familia y eficaz en protección.',
    care: 'Ejercicio intenso diario. Cepillado mínimo (pelaje corto). Socialización temprana. Revisiones cardíacas periódicas (propenso a miocardiopatía).',
  },
  Greater_Swiss_Mountain_dog: {
    temperament: 'Amistoso, fiel, enérgico',
    size: 'Muy grande (36–68 kg)',
    energy: 'Moderada-alta',
    lifespan: '8–11 años',
    origin: 'Suiza',
    description: 'El más grande de los perros de montaña suizos. Tricolor y poderoso.',
    care: 'Ejercicio regular. Cepillado semanal. Dieta especial para razas gigantes. Vigilar displasia de cadera y codo.',
  },
  Bernese_mountain_dog: {
    temperament: 'Apacible, fiel, afectuoso',
    size: 'Grande (38–50 kg)',
    energy: 'Moderada',
    lifespan: '7–10 años',
    origin: 'Suiza',
    description: 'El Berner Sennenhund. Tricolor y esponjoso. Perro familiar suizo de corazón noble.',
    care: 'Cepillado profundo 2–3 veces semana. Dieta para razas grandes. Revisar displasia y cáncer (propenso). Ejercicio moderado.',
  },
  Appenzeller: {
    temperament: 'Animado, confiado, leal',
    size: 'Mediano (22–32 kg)',
    energy: 'Alta',
    lifespan: '12–15 años',
    origin: 'Suiza',
    description: 'Perro de montaña suizo tricolor ágil y trabajador. Excelente en pastoreo y guardia.',
    care: 'Ejercicio intenso diario. Cepillado semanal. Estimulación mental. Dieta balanceada para razas medianas activas.',
  },
  EntleBucher: {
    temperament: 'Leal, animado, seguro de sí',
    size: 'Mediano (20–30 kg)',
    energy: 'Alta',
    lifespan: '11–13 años',
    origin: 'Suiza',
    description: 'El más pequeño de los cuatro perros suizos de montaña. Compacto y enérgico.',
    care: 'Ejercicio activo diario. Cepillado semanal. Estimulación mental. Alimentación balanceada.',
  },
  boxer: {
    temperament: 'Juguetón, devoto, leal',
    size: 'Grande (22–32 kg)',
    energy: 'Alta',
    lifespan: '9–15 años',
    origin: 'Alemania',
    description: 'Energético y payaso. Eterno cachorro que adora a los niños. Excelente guardián.',
    care: 'Ejercicio abundante. Limpieza de pliegues faciales. Dieta de calidad. Proteger del calor (braquicéfalo moderado). Revisiones cardíacas.',
  },
  bull_mastiff: {
    temperament: 'Confiable, protector, devoto',
    size: 'Muy grande (45–59 kg)',
    energy: 'Moderada',
    lifespan: '8–10 años',
    origin: 'Reino Unido',
    description: 'Guardián silencioso. Combina la velocidad del Bulldog con la fuerza del Mastiff.',
    care: 'Socialización temprana. Ejercicio moderado. Dieta para razas gigantes. Limpieza de pliegues. Vigilar displasia y problemas cardíacos.',
  },
  Tibetan_mastiff: {
    temperament: 'Independiente, protector, leal',
    size: 'Muy grande (45–73 kg)',
    energy: 'Moderada',
    lifespan: '10–14 años',
    origin: 'Tíbet',
    description: 'Guardián de monasterios del Himalaya. Majestuoso y primitivo. Adaptado al frío.',
    care: 'Cepillado del pelaje abundante semanalmente. Espacio exterior amplio. Dieta para razas gigantes. Entrenamiento temprano necesario.',
  },
  French_bulldog: {
    temperament: 'Adaptable, juguetón, inteligente',
    size: 'Pequeño (8–14 kg)',
    energy: 'Baja-moderada',
    lifespan: '10–12 años',
    origin: 'Francia',
    description: 'Bulldog compacto con orejas de murciélago. Ideal para apartamentos y vida urbana.',
    care: 'Limpieza de pliegues faciales diariamente. Evitar calor excesivo (braquicéfalo). Paseos cortos. Control de peso. Cepillado semanal mínimo.',
  },
  Great_Dane: {
    temperament: 'Amistoso, dependiente, paciente',
    size: 'Gigante (50–90 kg)',
    energy: 'Moderada',
    lifespan: '7–10 años',
    origin: 'Alemania',
    description: 'El Apolo de los perros. A pesar de su tamaño, es afectuoso y gentil.',
    care: 'Dieta especial razas gigantes (prevenir torsión gástrica). Ejercicio moderado. Espacio amplio. Cepillado mínimo. Revisiones articulares y cardíacas.',
  },
  Saint_Bernard: {
    temperament: 'Paciente, gentil, amistoso',
    size: 'Gigante (64–120 kg)',
    energy: 'Moderada',
    lifespan: '8–10 años',
    origin: 'Suiza / Italia',
    description: 'Perro de rescate alpino por excelencia. Gentil gigante ideal para familias.',
    care: 'Dieta para razas gigantes. Espacio grande. Cepillado 2 veces semana. Vigilar displasia y torsión gástrica. Limpieza regular de babas.',
  },
  Eskimo_dog: {
    temperament: 'Amistoso, inteligente, alerta',
    size: 'Mediano-grande (20–48 kg)',
    energy: 'Alta',
    lifespan: '12–15 años',
    origin: 'América del Norte (Inuit)',
    description: 'Perro de trineo ártico resistente al frío extremo. Activo y laborioso.',
    care: 'Cepillado abundante del doble pelaje. Ejercicio intenso. Dieta para razas activas. No tolera el calor extremo.',
  },
  malamute: {
    temperament: 'Leal, juguetón, digno',
    size: 'Grande (34–43 kg)',
    energy: 'Alta',
    lifespan: '10–14 años',
    origin: 'Alaska, EE.UU.',
    description: 'El más robusto de los perros de trineo. Amistoso pero independiente.',
    care: 'Cepillado profundo del doble pelaje. Ejercicio intenso. Dieta abundante de calidad. Socialización con otros perros (dominancia).',
  },
  Siberian_husky: {
    temperament: 'Amistoso, gentil, alerta',
    size: 'Mediano (16–27 kg)',
    energy: 'Muy alta',
    lifespan: '12–14 años',
    origin: 'Siberia',
    description: 'Perro de trineo por naturaleza. Necesita mucho ejercicio. Ojos azules y vocalización única.',
    care: 'Ejercicio muy intenso. Cepillado abundante (muda estacional intensa). Vallado alto seguro. Dieta de calidad. No tolera calor extremo.',
  },

  // ── Razas nórdicas / Otras ────────────────────────────────────────────────
  Leonberg: {
    temperament: 'Amistoso, gentil, leal',
    size: 'Gigante (41–77 kg)',
    energy: 'Moderada',
    lifespan: '8–9 años',
    origin: 'Alemania',
    description: 'León en forma de perro. Creado para asemejarse al león del escudo de Leonberg.',
    care: 'Cepillado profundo de su pelaje largo. Dieta para razas gigantes. Ejercicio moderado. Socialización temprana. Control de displasia.',
  },
  Newfoundland: {
    temperament: 'Dulce, paciente, devoto',
    size: 'Gigante (45–70 kg)',
    energy: 'Moderada',
    lifespan: '8–10 años',
    origin: 'Terranova, Canadá',
    description: 'El oso gentil. Excepcional nadador y perro de rescate acuático. Adorable con niños.',
    care: 'Cepillado profundo 2–3 veces semana. Dieta para razas gigantes. Ejercicio moderado incluyendo natación. Limpieza de babas.',
  },
  Great_Pyrenees: {
    temperament: 'Paciente, calmado, obediente',
    size: 'Grande (40–54 kg)',
    energy: 'Moderada',
    lifespan: '10–12 años',
    origin: 'Pirineos (Francia / España)',
    description: 'Guardián ancestral de los rebaños en los Pirineos. Blanco, majestuoso y protector.',
    care: 'Cepillado del pelaje blanco abundante semanalmente. Ejercicio moderado. Espacio exterior. Dieta para razas grandes.',
  },
  Samoyed: {
    temperament: 'Adaptable, amistoso, gentil',
    size: 'Grande (16–30 kg)',
    energy: 'Alta',
    lifespan: '12–14 años',
    origin: 'Siberia',
    description: 'La sonrisa del Samoyed es inconfundible. Pelaje blanco esponjoso de mantenimiento intenso.',
    care: 'Cepillado abundante (muda muy intensa). Ejercicio activo diario. No tolera calor. Dieta de calidad balanceada.',
  },
  chow: {
    temperament: 'Serio, distante, leal a su dueño',
    size: 'Mediano (20–32 kg)',
    energy: 'Baja-moderada',
    lifespan: '9–15 años',
    origin: 'China',
    description: 'Raza antigua china con lengua azulada. Independiente y muy leal a un solo dueño.',
    care: 'Cepillado del pelaje esponjoso profundamente 2–3 veces semana. Evitar calor. Socialización desde cachorro (carácter dominante).',
  },
  keeshond: {
    temperament: 'Juguetón, agudo, adaptable',
    size: 'Mediano (14–20 kg)',
    energy: 'Moderada',
    lifespan: '12–15 años',
    origin: 'Países Bajos',
    description: 'Perro nacional holandés. Llamativo pelaje gris y negro con gafas características.',
    care: 'Cepillado del doble pelaje abundante 2 veces semana. Ejercicio moderado. Dieta balanceada. Socialización fácil por su carácter amistoso.',
  },
  Brabancon_griffon: {
    temperament: 'Curioso, alerta, sensible',
    size: 'Pequeño (3–6 kg)',
    energy: 'Moderada',
    lifespan: '12–15 años',
    origin: 'Bélgica',
    description: 'Griffon bruxellois de cara lisa. Pequeño y expresivo, con cara casi humana.',
    care: 'Cepillado semanal mínimo. Limpieza facial. Dos comidas pequeñas al día. Paseos moderados. Sensible al frío.',
  },
  Pembroke: {
    temperament: 'Afectuoso, audaz, alerta',
    size: 'Pequeño-mediano (10–14 kg)',
    energy: 'Alta',
    lifespan: '12–15 años',
    origin: 'Pembrokeshire, Gales',
    description: 'El Corgi sin cola favorito de la reina Isabel II. Enérgico e inteligente.',
    care: 'Cepillado semanal (muda abundante). Ejercicio diario activo. Dieta controlada (propenso a peso). Estimulación mental.',
  },
  Cardigan: {
    temperament: 'Leal, afectuoso, alerta',
    size: 'Mediano (11–17 kg)',
    energy: 'Alta',
    lifespan: '12–15 años',
    origin: 'Cardiganshire, Gales',
    description: 'Corgi con cola. Más antiguo y robusto que el Pembroke. Excelente perro de pastoreo.',
    care: 'Cepillado semanal. Ejercicio diario activo. Dieta controlada. Revisión de espalda (cuerpo largo).',
  },

  // ── Caniches / Poodles ───────────────────────────────────────────────────
  toy_poodle: {
    temperament: 'Inteligente, activo, alerta',
    size: 'Muy pequeño (2–4 kg)',
    energy: 'Alta',
    lifespan: '14–18 años',
    origin: 'Francia / Alemania',
    description: 'El más pequeño de los caniches. Hipoalergénico y extremadamente inteligente.',
    care: 'Esquilado profesional cada 6–8 semanas. Cepillado frecuente. Dos comidas pequeñas. Estimulación mental y ejercicio moderado.',
  },
  miniature_poodle: {
    temperament: 'Inteligente, activo, alerta',
    size: 'Pequeño (12–15 kg)',
    energy: 'Alta',
    lifespan: '13–15 años',
    origin: 'Francia / Alemania',
    description: 'Caniche mediano. Equilibrio perfecto entre el toy y el estándar.',
    care: 'Esquilado profesional cada 6–8 semanas. Ejercicio activo diario. Estimulación mental. Dieta de calidad.',
  },
  standard_poodle: {
    temperament: 'Inteligente, activo, orgulloso',
    size: 'Grande (20–32 kg)',
    energy: 'Alta',
    lifespan: '12–15 años',
    origin: 'Francia / Alemania',
    description: 'Una de las razas más inteligentes. Hipoalergénica y muy adaptable. Excelente en deportes caninos.',
    care: 'Esquilado profesional cada 6–8 semanas. Ejercicio intenso diario. Estimulación mental constante. Revisión de oídos.',
  },

  // ── Razas exóticas / Sin pelo ────────────────────────────────────────────
  Mexican_hairless: {
    temperament: 'Tranquilo, alegre, atento',
    size: 'Variable (4–23 kg)',
    energy: 'Moderada',
    lifespan: '13–18 años',
    origin: 'México',
    description: 'Xoloitzcuintle o Xolo. Una de las razas más antiguas del mundo. Sagrado para los aztecas.',
    care: 'Protector solar en piel expuesta al sol. Hidratación de la piel. Protección ante el frío (ropa). Dieta balanceada. Higiene dental importante.',
  },

  // ── Cánidos salvajes ──────────────────────────────────────────────────────
  dingo: {
    temperament: 'Salvaje, alerta, independiente',
    size: 'Mediano (12–22 kg)',
    energy: 'Muy alta',
    lifespan: '10–13 años',
    origin: 'Australia',
    description: 'Perro salvaje australiano. Semi-domesticado en algunas regiones.',
    care: 'No es una mascota convencional. Requiere espacio muy amplio, dieta basada en carne y manejo especializado.',
  },
  dhole: {
    temperament: 'Social, alerta, inteligente',
    size: 'Mediano (12–21 kg)',
    energy: 'Muy alta',
    lifespan: '10–13 años',
    origin: 'Asia del Sur y Este',
    description: 'Perro salvaje asiático (Cuon alpinus). Caza en manada. Especie vulnerable.',
    care: 'Especie salvaje; no apta como mascota. Requiere entorno natural extenso y dieta carnívora.',
  },
  African_hunting_dog: {
    temperament: 'Social, leal a la manada, activo',
    size: 'Mediano (20–30 kg)',
    energy: 'Muy alta',
    lifespan: '10–12 años',
    origin: 'África subsahariana',
    description: 'Licaón o perro salvaje africano (Lycaon pictus). El carnívoro terrestre más exitoso de África. Especie en peligro.',
    care: 'Especie salvaje en peligro crítico; no es mascota. Solo existe en reservas y programas de conservación.',
  },
};

function getBreedInfo(breed: string): BreedInfo {
  const normalized = breed.toLowerCase().replace(/[\s_-]/g, '');
  const key = Object.keys(BREED_INFO_DB).find(k =>
    normalized.includes(k.toLowerCase().replace(/[\s_-]/g, '')) ||
    k.toLowerCase().replace(/[\s_-]/g, '').includes(normalized)
  );
  return key ? BREED_INFO_DB[key] : { ...BREED_INFO_DB['default'], origin: 'Varias regiones' };
}

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, HttpClientModule, FormsModule, MetricsComponent],
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.css'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AppComponent implements OnInit, OnDestroy {

  // ── Estado ────────────────────────────────────────────────────────────────
  results  = signal<ResultCard[]>([]);
  history  = signal<HistoryItem[]>([]);
  stats    = signal<Stats>({ total: 0, correct: 0, wrong: 0 });
  loading  = signal(false);
  dragOver = signal(false);
  modelOk  = signal(true);
  activePage = signal<'home' | 'metrics'>('home');
  toastMsg = signal('');
  toastVisible = signal(false);

  commentInputs: Record<string, string> = {};

  openMetrics() {
    this.activePage.set('metrics');
  }

  closeMetrics() {
    this.activePage.set('home');
  }

  avgConfidence = computed(() => {
    const r = this.results();
    if (r.length === 0) return '—';
    const avg = r.reduce((s, x) => s + x.confidence, 0) / r.length;
    return avg.toFixed(1) + '%';
  });

  private destroy$ = new Subject<void>();
  private toastTimer: any;

  constructor(
    private api: DogApiService,
    private cdr: ChangeDetectorRef,
  ) {}

  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
  }

  // ── Health check ──────────────────────────────────────────────────────────
  private checkHealth() {
    this.api.health().pipe(
      catchError(() => of(null)),
      takeUntil(this.destroy$),
    ).subscribe(res => {
      this.modelOk.set(res?.model_loaded ?? false);
      if (!this.modelOk()) {
        this.showToast('Modelo no cargado en el servidor');
      }
    });
  }

  // ── Drag & Drop ───────────────────────────────────────────────────────────
  onDragOver(e: DragEvent) {
    e.preventDefault();
    this.dragOver.set(true);
  }

  onDragLeave(e: DragEvent) {
    e.preventDefault();
    this.dragOver.set(false);
  }

  onDrop(e: DragEvent) {
    e.preventDefault();
    this.dragOver.set(false);
    const files = Array.from(e.dataTransfer?.files ?? [])
      .filter(f => f.type.startsWith('image/'));
    if (files.length) this.processFiles(files);
  }

  // ── File input ────────────────────────────────────────────────────────────
  handleFiles(e: Event) {
    const input = e.target as HTMLInputElement;
    if (!input.files?.length) return;
    const files = Array.from(input.files);
    this.processFiles(files);
    input.value = '';
  }

  // ── Helper: File → base64 data URL ───────────────────────────────────────
private fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload  = () => resolve(reader.result as string);
    reader.onerror = () => reject(new Error('Error leyendo archivo'));
    reader.readAsDataURL(file);
  });
}

// ── Procesamiento de imágenes ─────────────────────────────────────────────
// ── Procesamiento de imágenes ─────────────────────────────────────────────
private async processFiles(files: File[]) {
  if (!this.modelOk()) {
    this.showToast('El modelo no está disponible en el servidor');
    return;
  }

  const MAX_SIZE_MB = 10;
  const MIN_CONFIDENCE = 0.25; // ← umbral mínimo para considerar válida la predicción

  // ── Validación CLIENT-SIDE ────────────────────────────────────────────
  const validFiles: File[] = [];

  for (const file of files) {
    if (!file.type.startsWith('image/')) {
      this.showToast(`❌ "${file.name}": solo se admiten imágenes.`);
      continue;
    }
    if (file.size > MAX_SIZE_MB * 1024 * 1024) {
      this.showToast(`❌ "${file.name}": supera el límite de ${MAX_SIZE_MB} MB.`);
      continue;
    }
    validFiles.push(file);
  }

  if (!validFiles.length) return;

  this.loading.set(true);

  // Convertir a base64 ANTES de llamar la API (persisten tras reload)
  let base64Urls: string[];
  try {
    base64Urls = await Promise.all(validFiles.map(f => this.fileToBase64(f)));
  } catch {
    this.showToast('❌ Error leyendo las imágenes');
    this.loading.set(false);
    return;
  }

  const requests = validFiles.map(file =>
    this.api.predict(file).pipe(
      catchError(err => {
        // ── Errores del backend ──────────────────────────────────────
        const status  = err.status;
        const detail  = err.error?.detail ?? '';

        let msg = `❌ Error con "${file.name}"`;

        if (status === 413) {
          msg = `❌ "${file.name}": imagen demasiado pesada para el servidor (>10 MB).`;
        } else if (status === 415 || detail.toLowerCase().includes('format')) {
          msg = `❌ "${file.name}": formato no soportado por el servidor.`;
        } else if (
          status === 422 ||
          detail.toLowerCase().includes('corrupt') ||
          detail.toLowerCase().includes('invalid') ||
          detail.toLowerCase().includes('cannot identify')
        ) {
          msg = `❌ "${file.name}": imagen corrupta o no se pudo procesar.`;
        } else if (detail) {
          msg = `❌ "${file.name}": ${detail}`;
        }

        this.showToast(msg);
        return of(null);
      })
    )
  );

  forkJoin(requests).pipe(
    finalize(() => this.loading.set(false)),
    takeUntil(this.destroy$),
  ).subscribe(responses => {
    let added = 0;
    let rejected = 0;

    responses.forEach((res, i) => {
      if (!res) return;

      // ── Filtro de confianza mínima ────────────────────────────────
      if (res.top_confidence < MIN_CONFIDENCE) {
        this.showToast(`⚠️ "${validFiles[i].name}": no se detectó ningún perro con suficiente confianza (${(res.top_confidence * 100).toFixed(1)}%).`);
        rejected++;
        return;
      }

      const imgUrl     = base64Urls[i]; // ← base64, sobrevive recargas
      const confidence = Math.round(res.top_confidence * 10000) / 100;
      const breed      = this.formatBreed(res.top_breed);

      const card: ResultCard = {
        id:          crypto.randomUUID(),
        imgUrl,
        breed,
        confidence,
        predictions: res.predictions.map(p => ({
          breed:      this.formatBreed(p.breed),
          confidence: Math.round(p.confidence * 10000) / 100,
        })),
        gradcamUrl:  res.gradcam_base64
                       ? `data:image/png;base64,${res.gradcam_base64}`
                       : null,
        inferenceMs: res.inference_ms,
        feedback:    null,
        breedInfo:   getBreedInfo(breed),
        comments:    [],
      };

      this.commentInputs[card.id] = '';
      this.results.update(r => [card, ...r]);
      this.addToHistory({ id: card.id, imgUrl, breed: card.breed, confidence });
      this.stats.update(s => ({ ...s, total: s.total + 1 }));
      added++;
    });

    if (added > 0) {
      this.saveResults();
      this.showToast(`✓ ${added} imagen(es) analizadas`);
    }
  });
}

private saveResults() {
  try {
    localStorage.setItem('dv_results', JSON.stringify(this.results()));
  } catch {}
}

private loadResults() {
  try {
    const raw = localStorage.getItem('dv_results');
    if (raw) {
      const cards: ResultCard[] = JSON.parse(raw);
      this.results.set(cards);
      // Restaurar inputs de comentarios
      cards.forEach(c => { this.commentInputs[c.id] = ''; });
      // Recalcular stats
      const total   = cards.length;
      const correct = cards.filter(c => c.feedback === 'correct').length;
      const wrong   = cards.filter(c => c.feedback === 'wrong').length;
      this.stats.set({ total, correct, wrong });
    }
  } catch {}
}

ngOnInit() {
  this.loadResults();   // ← antes que history para que el orden sea correcto
  this.loadHistory();
  this.checkHealth();
}


// ── Cerrar / eliminar tarjeta ─────────────────────────────────────────────

removeCard(cardId: string) {
  // Ajustar stats si tenía feedback
  const card = this.results().find(c => c.id === cardId);
  if (card) {
    this.stats.update(s => ({
      total:   s.total   - 1,
      correct: card.feedback === 'correct' ? s.correct - 1 : s.correct,
      wrong:   card.feedback === 'wrong'   ? s.wrong   - 1 : s.wrong,
    }));
    // Revocar URL de objeto para liberar memoria
    if (card.imgUrl?.startsWith('blob:')) URL.revokeObjectURL(card.imgUrl);
  }

  this.results.update(r => r.filter(c => c.id !== cardId));
  this.history.update(h => h.filter(h => h.id !== cardId));
  delete this.commentInputs[cardId];
  this.saveHistory();
  this.saveComments();
  this.saveResults();
}

  // ── Feedback (bloqueado tras primera selección) ───────────────────────────
  feedback(cardId: string, type: 'correct' | 'wrong') {
    const card = this.results().find(c => c.id === cardId);
    if (!card || card.feedback !== null) return;

    this.results.update(r =>
      r.map(c => c.id === cardId ? { ...c, feedback: type } : c)
    );
    this.stats.update(s => ({
      ...s,
      correct: type === 'correct' ? s.correct + 1 : s.correct,
      wrong:   type === 'wrong'   ? s.wrong   + 1 : s.wrong,
    }));
    this.showToast(type === 'correct' ? ' Marcado como correcto' : ' Marcado como incorrecto');
    this.saveComments();
    this.saveResults();
  }

  // ── Comentarios ───────────────────────────────────────────────────────────
  addComment(cardId: string) {
    const text = (this.commentInputs[cardId] ?? '').trim();
    if (!text) return;

    const comment: Comment = {
      id:        crypto.randomUUID(),
      text,
      timestamp: Date.now(),
    };

    this.results.update(r =>
      r.map(c => c.id === cardId
        ? { ...c, comments: [...c.comments, comment] }
        : c
      )
    );

    this.commentInputs[cardId] = '';
    this.saveComments();
    this.showToast(' Comentario guardado');
    this.cdr.markForCheck();
    this.saveResults();
  }

  deleteComment(cardId: string, commentId: string) {
    this.results.update(r =>
      r.map(c => c.id === cardId
        ? { ...c, comments: c.comments.filter(cm => cm.id !== commentId) }
        : c
      )
    );
    this.saveComments();
    this.saveResults();
  }

  formatDate(ts: number): string {
    return new Date(ts).toLocaleString('es-CO', {
      day: '2-digit', month: 'short',
      hour: '2-digit', minute: '2-digit',
    });
  }

  // ── Historial ─────────────────────────────────────────────────────────────
  private addToHistory(item: HistoryItem) {
    this.history.update(h => [item, ...h].slice(0, 50));
    this.saveHistory();
  }

  clearHistory() {
    this.history.set([]);
    localStorage.removeItem('dv_history');
    this.showToast('Historial limpiado');
  }

  private saveHistory() {
     try { localStorage.setItem('dv_history', JSON.stringify(this.history())); } catch {}
  }

  private loadHistory() {
    try {
      const raw = localStorage.getItem('dv_history');
      if (raw) this.history.set(JSON.parse(raw));
    } catch {}
  }

  private saveComments() {
    try {
      const data = this.results().map(c => ({
        id: c.id,
        feedback: c.feedback,
        comments: c.comments,
      }));
      localStorage.setItem('dv_comments', JSON.stringify(data));
    } catch {}
  }

  // ── Toast ─────────────────────────────────────────────────────────────────
  showToast(msg: string) {
    this.toastMsg.set(msg);
    this.toastVisible.set(true);
    clearTimeout(this.toastTimer);
    this.toastTimer = setTimeout(() => this.toastVisible.set(false), 2800);
  }

  // ── Helpers ───────────────────────────────────────────────────────────────
  formatBreed(raw: string): string {
    const name = raw.includes('-') ? raw.split('-').slice(1).join(' ') : raw;
    return name.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase());
  }

  alternatives(card: ResultCard) {
    return card.predictions.slice(1);
  }

  trackById(_: number, item: { id: string }) { return item.id; }
}