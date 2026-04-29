import React, { useState, useEffect, useMemo } from 'react';
import {
  CheckCircle2, XCircle, MinusCircle, AlertCircle, Circle,
  Plus, Search, ChevronRight, ChevronDown, Trash2, Download, ArrowLeft,
  MapPin, Book, ClipboardCheck, FileSignature, FileText,
  Hash, Copy, Check, AlertTriangle, Sparkles, Calendar,
  ShieldCheck, Clock, Building, Pencil
} from 'lucide-react';

// =============================================================================
// DISTRICTES DE BARCELONA
// =============================================================================
const DISTRICTES = [
  '01 — Ciutat Vella', '02 — Eixample', '03 — Sants-Montjuïc', '04 — Les Corts',
  '05 — Sarrià-Sant Gervasi', '06 — Gràcia', '07 — Horta-Guinardó',
  '08 — Nou Barris', '09 — Sant Andreu', '10 — Sant Martí'
];

// =============================================================================
// PARTIDES INCA — actualització d'inventari (segons m² d'obra)
// =============================================================================
const PARTIDES_INCA = [
  { llindar_max: 1000, import: 550, descripcio: 'per a obres inferiors a 1.000 m²' },
  { llindar_max: 10000, import: 1094.50, descripcio: 'per a obres entre 1.000 i 10.000 m²' },
  { llindar_max: Infinity, import: 2194.50, descripcio: 'per a obres superiors a 10.000 m²' },
];

function partidaINCA(m2) {
  if (!m2 || m2 <= 0) return null;
  return PARTIDES_INCA.find(p => m2 <= p.llindar_max);
}

const TEXT_PARTIDA_INCA = `Partida per a l'actualització i gestió d'inventaris del Departament d'Espai Urbà (incloent Senyalització horitzontal i vertical, Semaforització, Paviments, Mobiliari Urbà i Cartografia d'acord amb els criteris dels plecs tècnics corresponents i la base cartogràfica de l'Ajuntament de Barcelona`;

// =============================================================================
// CHECKLIST OFICIAL — 13 seccions A–M (FITXA CHECK LIST)
// =============================================================================
const CHECKLIST_OFICIAL = [
  {
    codi: 'A', titol: 'Consideracions generals',
    items: [
      { id: 'A-01', criteri: 'El projecte contempla un estudi complet d\'enginyeria de trànsit que avali el correcte funcionament de les instal·lacions semafòriques?' },
      { id: 'A-02', criteri: 'Les columnes semafòriques estan instal·lades, en la mesura del possible, dins la peça de pedra de gual del pas de vianants?' },
      { id: 'A-03', criteri: 'Es preveu cossos de semàfors model Barcelona o S9, amb òptiques de LED segons especificacions del Servei de Regulació?' },
      { id: 'A-04', criteri: 'S\'ha tingut en compte l\'arbrat urbà perquè no tapi els semàfors (ni inicialment ni amb el creixement)?' },
      { id: 'A-05', criteri: 'Es contempla la retirada d\'instal·lacions sense servei i el cegament i pavimentat d\'arquetes innecessàries?' },
    ]
  },
  {
    codi: 'B', titol: 'Escomesa elèctrica',
    items: [
      { id: 'B-01', criteri: 'Hi ha una estació de Bicing pròxima?' },
      { id: 'B-02', criteri: 'Si n\'hi ha, el projecte preveu connectar-se a l\'escomesa del Bicing?' },
      { id: 'B-03', criteri: 'Si no n\'hi ha, es preveu l\'execució d\'una nova escomesa elèctrica?' },
      { id: 'B-04', criteri: 'L\'escomesa apareix en memòria, plànols, plec i pressupost?' },
      { id: 'B-05', criteri: 'Es contemplen totes les partides per deixar l\'escomesa legalitzada?' },
      { id: 'B-06', criteri: 'L\'escomesa disposa de proteccions i element de mesura?' },
    ]
  },
  {
    codi: 'C', titol: 'Regulador',
    items: [
      { id: 'C-01', criteri: 'Està identificada la posició exacta del regulador en plànols?' },
      { id: 'C-02', criteri: 'En plànol de planta, el regulador apareix amb el codi de cruïlla i altres elements connectats (mesura, TV, balises…)?' },
      { id: 'C-03', criteri: 'Està identificat el SAI i l\'adreça postal de la connexió de servei elèctrica?' },
      { id: 'C-04', criteri: 'El regulador està connectat a la connexió de servei elèctrica de la cruïlla?' },
      { id: 'C-05', criteri: 'Tots els semàfors de l\'encreuament estan connectats al regulador com a grup independent?' },
      { id: 'C-06', criteri: 'Es valora l\'antiguitat del regulador (>12 anys requereix renovació)?' },
      { id: 'C-07', criteri: 'En cas de nova instal·lació, és del tipus homologat Barcelona?' },
      { id: 'C-08', criteri: 'Es preveu que el regulador sigui accessible durant tota l\'execució de l\'obra?' },
    ]
  },
  {
    codi: 'D', titol: 'Cablejat',
    items: [
      { id: 'D-01', criteri: 'Totes les connexions són directes, sense entroncaments?' },
      { id: 'D-02', criteri: 'Les conduccions són rectes amb arquetes en canvis de direcció?' },
      { id: 'D-03', criteri: 'Existeix algun tram superior a 30 m sense arqueta intermèdia? (ha de ser NO)' },
      { id: 'D-04', criteri: 'El cable d\'escomesa és RV-k 0,6/1kV, 2x10 mm² (UNE 21123), coure flexibilitat classe 5?' },
      { id: 'D-05', criteri: 'El cable d\'alimentació de semàfors és RV-k 0,6/1kV, 4x2,5 mm² (UNE 21123), coure flexibilitat classe 5?' },
      { id: 'D-06', criteri: 'Plànol de planta amb canalitzacions noves i existents diferenciades per colors, amb amidaments, núm. tubs, material i diàmetre?' },
    ]
  },
  {
    codi: 'E', titol: 'Arquetes',
    items: [
      { id: 'E-01', criteri: 'Totes les arquetes són accessibles (sense mobiliari urbà que en dificulti l\'accés)?' },
      { id: 'E-02', criteri: 'Es preveuen arquetes en trams rectes cada 30 m (40x40 o 60x60 cm)?' },
      { id: 'E-03', criteri: 'Es preveuen arquetes en canvis bruscs de direcció (60x60 cm)?' },
      { id: 'E-04', criteri: 'Es preveuen arquetes a banda i banda dels passos de calçada (60x60 cm)?' },
      { id: 'E-05', criteri: 'Es preveu arqueta davant del regulador (60x60 cm)?' },
      { id: 'E-06', criteri: 'Tapes: fosa dúctil GGG40, UNE EN 124, classe B-125, acabat negre asfàltic, inscripció "Senyals de Trànsit"?' },
      { id: 'E-07', criteri: 'Les arquetes inclouen maons gero a la base per facilitar el drenatge (sense omplir els forats amb ciment)?' },
      { id: 'E-08', criteri: 'Els tubulars d\'accés estan taponats per evitar l\'entrada d\'animals?' },
      { id: 'E-09', criteri: 'Totes les arquetes estan situades en vorera (mai en calçada)?' },
      { id: 'E-10', criteri: 'Plànol de planta amb arquetes noves i existents diferenciades per colors, amb dimensions?' },
    ]
  },
  {
    codi: 'F', titol: 'Comunicacions',
    items: [
      { id: 'F-01', criteri: 'El regulador queda centralitzat al CCTU (c. Torrent de l\'Olla 218) amb protocol de comunicacions Barcelona?' },
      { id: 'F-02', criteri: 'El traçat de la xarxa IMI passa pel regulador?' },
    ]
  },
  {
    codi: 'G', titol: 'Rases en vorera',
    items: [
      { id: 'G-01', criteri: 'Profunditat mínima 65 cm (comptant formigó de neteja)?' },
      { id: 'G-02', criteri: 'Amplada 40 cm?' },
      { id: 'G-03', criteri: 'Parets verticals?' },
      { id: 'G-04', criteri: 'Capa de formigó pastat de neteja al fons?' },
      { id: 'G-05', criteri: 'Prisma de formigó fins 10 cm per sobre dels tubulars?' },
      { id: 'G-06', criteri: 'Reblert amb sauló compactat al 95% PM?' },
      { id: 'G-07', criteri: 'Capa d\'avís de material plàstic?' },
      { id: 'G-08', criteri: 'Reposició del paviment igual al preexistent?' },
    ]
  },
  {
    codi: 'H', titol: 'Encreuament de calçada',
    items: [
      { id: 'H-01', criteri: 'Profunditat mínima 85 cm (comptant formigó de neteja)?' },
      { id: 'H-02', criteri: 'Amplada 60 cm?' },
      { id: 'H-03', criteri: 'Parets verticals amb sobreample de 30 cm?' },
      { id: 'H-04', criteri: 'Capa de formigó pastat de neteja al fons?' },
      { id: 'H-05', criteri: 'Tota la rasa formigonada?' },
      { id: 'H-06', criteri: 'Capa d\'avís de material plàstic?' },
      { id: 'H-07', criteri: 'Reposició de l\'aglomerat segons característiques de la via?' },
      { id: 'H-08', criteri: 'Es preveuen proteccions específiques (sobreample asfàltic) per interferència amb serveis existents?' },
      { id: 'H-09', criteri: 'El pas sota calçada és perpendicular a aquesta?' },
    ]
  },
  {
    codi: 'I', titol: 'Tubulars',
    items: [
      { id: 'I-01', criteri: 'Tubs de polietilè d\'alta densitat (PEAD), doble paret (llisa interior, corrugada exterior), unió per termofusió?' },
      { id: 'I-02', criteri: 'Diàmetre 110 mm exterior, amb guia o fiador per al pas de cable?' },
      { id: 'I-03', criteri: 'Disposició: 2 tubs de 110 mm en vorera i 4 tubs de 110 mm en pas de calçada?' },
      { id: 'I-04', criteri: 'Compleix EN 50086, marcat a la coberta exterior i data de fabricació?' },
      { id: 'I-05', criteri: 'Resistència a l\'aixafada 5% > 450 N i resistència a l\'impacte 28 J (5 kg / 570 mm)?' },
      { id: 'I-06', criteri: 'Suporta sense deformació la temperatura de 60 °C?' },
    ]
  },
  {
    codi: 'J', titol: 'Bàculs troncocònics',
    items: [
      { id: 'J-01', criteri: 'Alçada 6 m?' },
      { id: 'J-02', criteri: 'Gruix de xapa mínim 3 mm?' },
      { id: 'J-03', criteri: 'Conicitat del 12 al 14 %?' },
      { id: 'J-04', criteri: 'Placa de fixació quadrada amb obertura central de 190 mm i quatre trepants colissos, amb anell de reforç i cartel·les?' },
      { id: 'J-05', criteri: 'Arc de curvatura de 75° amb radi de 1,50 m i maniguet d\'adaptació segons UNE 72-402-80?' },
      { id: 'J-06', criteri: 'Tronc del con de planxa d\'acer st37 (UNE EN 40), una sola peça soldada per generatriu, elèctrode continu, atmosfera controlada?' },
      { id: 'J-07', criteri: 'Perns d\'ancoratge en acer F-111 (UNE 3601175), roscats 100 mm?' },
      { id: 'J-08', criteri: 'Soldadures qualitat ≥2 segons UNE 14011-74?' },
      { id: 'J-09', criteri: 'Galvanitzat en calent segons UNE-EN ISO 1461:2010 (mínim 98,5% Zn, dipòsit ≥600 g/m²)?' },
    ]
  },
  {
    codi: 'K', titol: 'Columnes cilíndriques',
    items: [
      { id: 'K-01', criteri: 'Construïdes amb 1 únic segment de diàmetre invariable?' },
      { id: 'K-02', criteri: 'Fabricades en polièster reforçat amb fibra de vidre (PRFV)?' },
      { id: 'K-03', criteri: 'Compleix UNE-EN 40-7?' },
      { id: 'K-04', criteri: 'Compleix UNE-EN 12767:2009 (seguretat passiva)?' },
      { id: 'K-05', criteri: 'Sistema d\'ancoratge basat en encastament?' },
      { id: 'K-06', criteri: 'Capaces de suportar vents superiors a 200 km/h?' },
    ]
  },
  {
    codi: 'L', titol: 'Semàfors',
    items: [
      { id: 'L-01', criteri: 'Plànol de planta amb suports, semàfors i números de grup?' },
      { id: 'L-02', criteri: 'Capçals LED en policarbonat estabilitzat acolorit en massa, estructura interna en alumini, color groc de fàbrica?' },
      { id: 'L-03', criteri: 'Compleixen EN 12368 i UNE EN 12899?' },
      { id: 'L-04', criteri: 'Òptica LED Ø200 mm, aparença pixelada (LEDs de 5 mm), lent frontal incolora, IP65, 42 Vac?' },
      { id: 'L-05', criteri: 'Capçals antics (incandescència): policarbonat Ø200-300 mm, modular, marcatge CE, EN 12368?' },
    ]
  },
  {
    codi: 'M', titol: 'Presa de terra',
    items: [
      { id: 'M-01', criteri: 'Totes les masses (columnes acer galvanitzat, suports d\'alumini, mobiliari urbà a <2 m) connectades a la línia principal de terra?' },
      { id: 'M-02', criteri: 'Elèctrode tipus placa d\'acer (o coure) de 500x500x3 mm en arqueta amb placa en posició vertical?' },
      { id: 'M-03', criteri: 'Resistència de presa de terra ≤20 Ω (en instal·lacions noves, ≤10 Ω en posada en servei)?' },
      { id: 'M-04', criteri: 'Línia principal: cable unipolar de coure, aïllat 450/750V, recobriment verd-groc, secció mínima 16 mm²?' },
      { id: 'M-05', criteri: 'Derivacions als receptors: cable unipolar 2,5 mm² mínim?' },
      { id: 'M-06', criteri: 'Unió placa de terra ↔ línia principal amb conductor de coure nu de 35 mm² i abraçadora de soldadura aluminotèrmica?' },
      { id: 'M-07', criteri: 'Placa ubicada (preferiblement) a l\'arqueta davant del regulador?' },
    ]
  },
];

// =============================================================================
// VADEMÈCUM — contingut real extret del document Criteris generals_Semaforització
// =============================================================================
const VADEMECUM = [
  { ref: 'A', cat: 'Generals', titol: 'Cossos de semàfors model Barcelona o S9', text: 'Tota nova instal·lació de semàfors haurà de fer-se, obligatòriament, amb cossos de semàfors model Barcelona o S9, amb òptiques de LED segons especificacions del Servei de Regulació.' },
  { ref: 'A', cat: 'Generals', titol: 'Estudi d\'enginyeria de trànsit', text: 'El projecte ha de contemplar un estudi complet d\'enginyeria de trànsit que avali el correcte funcionament de les instal·lacions semafòriques plantejades.' },
  { ref: 'A', cat: 'Generals', titol: 'Accessibilitat del regulador durant l\'obra', text: 'Durant TOT el desenvolupament de l\'obra el regulador semafòric ha de ser sempre accessible per fer les operacions de manteniment necessàries. El regulador no pot quedar tancat dins de l\'obra.' },
  { ref: 'A', cat: 'Generals', titol: 'Columnes en peça de pedra de gual', text: 'Les columnes semafòriques aniran, sempre que sigui possible, dins la peça de pedra de gual del pas de vianants.' },
  { ref: 'A', cat: 'Generals', titol: 'Arbrat urbà', text: 'S\'ha de preveure que els arbres no tapin semàfors ni en el moment inicial (quan es plantin i siguin "joves") ni quan el seu creixement avanci.' },
  { ref: 'B', cat: 'Escomesa', titol: 'Connexió a estació de Bicing pròxima', text: 'En el cas que hi hagi una estació de Bicing a prop, s\'ha de connectar necessàriament a l\'escomesa del Bicing. En aquest cas, no s\'haurà de realitzar escomesa nova.' },
  { ref: 'B', cat: 'Escomesa', titol: 'Documentació de l\'escomesa', text: 'L\'escomesa ha d\'aparèixer en Memòria, plànols, Plec i Pressupost. Si l\'escomesa és nova, ha de ser legalitzada. El regulador ha de disposar d\'escomesa pròpia amb proteccions i element de mesura.' },
  { ref: 'C', cat: 'Regulador', titol: 'Renovació del regulador', text: 'No s\'exigeix renovar-lo en totes les circumstàncies. Només s\'ha de renovar si és molt antic, més de 12 anys.' },
  { ref: 'C', cat: 'Regulador', titol: 'Tipus homologat Barcelona', text: 'Tots els reguladors a instal·lar en noves instal·lacions seran del tipus homologat Barcelona. Tota nova instal·lació haurà de quedar centralitzada al CCTU al c. Torrent de l\'Olla 218, amb protocol de comunicacions BARCELONA.' },
  { ref: 'C', cat: 'Regulador', titol: 'Grup independent', text: 'Tots els semàfors (nous o ja en funcionament) que regulin un moviment determinat (vehicles o vianants) aniran configurats com a grup independent al regulador.' },
  { ref: 'D', cat: 'Cablejat', titol: 'Sense entroncaments', text: 'No s\'admetrà en cap cas que el cablejat resultant de les modificacions tingui entroncaments. Si cal, s\'haurà de canviar el cablejat necessari.' },
  { ref: 'D', cat: 'Cablejat', titol: 'Conductors d\'escomesa', text: 'Per al subministrament de l\'escomesa s\'utilitzarà cable tipus RV-k 0,6/1kV amb secció 2x10 mm² segons UNE 21123. Conductor de coure electrolític recuit, flexibilitat classe 5.' },
  { ref: 'D', cat: 'Cablejat', titol: 'Conductors d\'alimentació', text: 'Per a l\'alimentació dels semàfors des del regulador s\'utilitzarà cable tipus RV-k 0,6/1kV amb secció 4x2,5 mm² segons UNE 21123. Conductor de coure electrolític recuit, flexibilitat classe 5.' },
  { ref: 'E', cat: 'Arquetes', titol: 'Tipus i ubicació d\'arquetes', text: 'En trams rectes cada 30 m (40x40 o 60x60). A peu de columna podrà ser de 40x40 només si hi ha una única connexió; en la resta de casos serà de 60x60. En canvis bruscs de direcció: 60x60. A banda i banda dels passos de calçada: 60x60. Davant del regulador: 60x60.' },
  { ref: 'E', cat: 'Arquetes', titol: 'Tapes i marcs', text: 'Les tapes seran de fosa dúctil GGG40, complint UNE EN 124, classe B-125, amb acabat pintat en negre asfàltic. Incorporarà la inscripció "Senyals de Trànsit".' },
  { ref: 'E', cat: 'Arquetes', titol: 'Drenatge i tubulars', text: 'Les arquetes inclouran a la base maons gero per facilitar-ne el drenatge. En cap cas s\'ompliran els forats del gero amb ciment. Els tubulars seran taponats per evitar que certs animals (ratolins, dracs, etc.) malmetin les instal·lacions.' },
  { ref: 'E', cat: 'Arquetes', titol: 'Sempre en vorera', text: 'Les arquetes han de col·locar-se sempre en vorera, mai en calçada.' },
  { ref: 'F', cat: 'Comunicacions', titol: 'Centralització al CCTU', text: 'IMI compta amb una xarxa independent per a la connexió amb el centre de control. Cal comprovar que el traçat de la xarxa IMI passi pel regulador. Cada creuament és independent, llevat que estigui connectat amb un creuament adjacent.' },
  { ref: 'G', cat: 'Rases', titol: 'Rasa en vorera', text: 'Profunditat 65 cm (comptant formigó de neteja). Amplada 40 cm. Parets verticals. Capa de formigó pastat de neteja al fons. Prisma de formigó fins a 10 cm per sobre dels tubulars. Reblert amb sauló compactat al 95% PM. Capa d\'avís de material plàstic. Reblert de formigó i reposició del paviment.' },
  { ref: 'H', cat: 'Rases', titol: 'Rasa en calçada', text: 'Profunditat 85 cm (comptant formigó de neteja). Amplada 60 cm. Parets verticals amb sobreample de 30 cm. Capa de formigó pastat de neteja al fons. Tota la rasa formigonada. Capa d\'avís de material plàstic. Reposició de l\'aglomerat segons característiques de la via.' },
  { ref: 'I', cat: 'Tubulars', titol: 'Especificacions de tubulars', text: 'Tubs de polietilè d\'alta densitat amb estructura de doble paret, llisa interior i corrugada exterior, unides per termofusió. Diàmetre exterior 110 mm. Han de portar guia o fiador per al pas del cable. Compliran EN 50086 marcada a la coberta exterior, data de fabricació, resistència a aixafada 5% > 450 N, impacte 28 J (5 kg / 570 mm), suportar 60 °C sense deformació.' },
  { ref: 'J', cat: 'Bàculs', titol: 'Bàcul troncocònic — geometria', text: 'Alçada 6 m. Gruix de xapa mínim 3 mm. Conicitat 12-14%. Tronc del con de planxa d\'acer st37 (UNE EN 40), peça única soldada per generatriu amb elèctrode continu i atmosfera controlada. Arc de curvatura 75° amb radi 1,50 m. Maniguet d\'adaptació segons UNE 72-402-80.' },
  { ref: 'J', cat: 'Bàculs', titol: 'Bàcul troncocònic — galvanitzat', text: 'Tractament de galvanitzat en calent segons UNE-EN ISO 1461:2010. Bany amb mínim 98,5% Zn pur, dipòsit mínim 600 g/m². Certificat de garantia ≥10 anys contra la corrosió.' },
  { ref: 'K', cat: 'Columnes', titol: 'Columnes cilíndriques de PRFV', text: 'Construïdes amb 1 únic segment de diàmetre invariable, en polièster reforçat amb fibra de vidre (PRFV). Alta rigidesa dielèctrica. Compleix UNE-EN 40-7 i UNE-EN 12767:2009. Sistema d\'ancoratge per encastament. Suporta vents superiors a 200 km/h.' },
  { ref: 'L', cat: 'Semàfors', titol: 'Capçals LED', text: 'Construcció en policarbonat estabilitzat acolorit en massa. Estructura interna fabricada en alumini. Sistema totalment modular. Subministrament de fàbrica en color groc. Compleixen EN 12368 i UNE EN 12899.' },
  { ref: 'L', cat: 'Semàfors', titol: 'Òptica LED', text: 'LEDs d\'alta lluminositat, diàmetre 200 mm, aparença pixelada amb LEDs de 5 mm. Lent frontal incolora amb alt grau de protecció contra impactes. Hermètica IP65. Tensió d\'alimentació 42 Vac. Norma EN 12368.' },
  { ref: 'M', cat: 'Presa de terra', titol: 'Elèctrode i resistència', text: 'Elèctrode tipus placa d\'acer (o coure) de 500x500x3 mm. La resistència de la placa de presa de terra no pot superar 20 Ω. En instal·lacions noves, en la posada en servei, el valor màxim permès serà de 10 Ω.' },
  { ref: 'M', cat: 'Presa de terra', titol: 'Línia principal de terra', text: 'Cable unipolar aïllat de coure 450/750V amb recobriment verd-groc i secció mínima 16 mm². Derivacions amb mateixes característiques però secció mínima 2,5 mm². Unió línia principal ↔ placa amb conductor de coure nu 35 mm² i soldadura aluminotèrmica.' },
  { ref: 'INCA', cat: 'Inventari', titol: 'Actualització inventari INCA', text: 'A la memòria, plec i pressupost cal especificar la partida d\'actualització de l\'inventari INCA segons els m² d\'obra: <1.000 m² → 550 €; 1.000-10.000 m² → 1.094,50 €; >10.000 m² → 2.194,50 €.' },
  { ref: 'AS', cat: 'Recepció', titol: 'AS BUILT', text: 'Un cop acabada l\'obra, cal incorporar i entregar al Departament la instal·lació definitiva en format AS BUILT. Cal actualitzar l\'inventari de regulació de trànsit (semàfors, canalitzacions, espires…) segons el plec INCA.' },
];

// =============================================================================
// TASQUES ADMINISTRATIVES — checklist intern del REP per cada projecte
// =============================================================================
const TASQUES_ADMIN = [
  { id: 'povi', label: "Donar d'alta al Excel POVI" },
  { id: 'carpeta-servidor', label: 'Crear carpeta al servidor' },
  { id: 'carpeta-outlook', label: 'Crear carpeta a Outlook' },
  { id: 'esdeveniment', label: 'Crear esdeveniment al calendari (Keren i Xavi en còpia)' },
];

function tasquesAdminPerDefecte() {
  return TASQUES_ADMIN.map(t => ({ id: t.id, fet: false, dataFet: null, observacions: '' }));
}

function comptesAdmin(tasques) {
  const llista = tasques || [];
  const fets = llista.filter(t => t.fet).length;
  return { fets, total: TASQUES_ADMIN.length, pendents: TASQUES_ADMIN.length - fets };
}

// =============================================================================
// HELPERS
// =============================================================================
const ESTATS_ITEM = {
  pending: { label: 'Pendent', color: '#9A938A', bg: '#F0EBE2', icon: Circle },
  ok: { label: 'Compleix', color: '#2D6B3E', bg: '#E3EEDE', icon: CheckCircle2 },
  warn: { label: 'Observació', color: '#B8861F', bg: '#F4EBD3', icon: AlertCircle },
  ko: { label: 'No compleix', color: '#A8331F', bg: '#F2DCD5', icon: XCircle },
  na: { label: 'No aplica', color: '#6B6660', bg: '#E8E5DF', icon: MinusCircle },
};

const QUALIFICACIONS_PROJECTE = {
  A: { label: 'A', desc: 'Favorable sense cap condició ni observació', color: '#2D6B3E', bg: '#E3EEDE', text: 'L\'informe del present projecte es considera amb qualificació A, FAVORABLE sense cap condició o observació.' },
  B: { label: 'B', desc: 'Favorable amb condicions a aplicar en fase d\'execució', color: '#5C7A2D', bg: '#EAEFD8', text: 'L\'informe del present projecte es considera amb qualificació B, FAVORABLE amb condicions o observacions a aplicar durant la fase d\'execució de l\'obra.' },
  C: { label: 'C', desc: 'Favorable amb condicions a incorporar al projecte executiu', color: '#B8861F', bg: '#F4EBD3', text: 'L\'informe del present projecte es considera amb qualificació C, FAVORABLE amb condicions a tenir en compte en el projecte executiu que s\'aprovi.' },
  D: { label: 'D', desc: 'Desfavorable', color: '#A8331F', bg: '#F2DCD5', text: 'L\'informe del present projecte es considera amb qualificació D, DESFAVORABLE pels motius de disconformitat indicats.' },
};

const QUALIFICACIONS_IPR = {
  A: { label: 'A', desc: 'Favorable, sense cap esmena a corregir', color: '#2D6B3E', bg: '#E3EEDE', text: 'L\'Informe Parcial de Recepció es considera amb qualificació A, FAVORABLE sense esmenes a corregir.' },
  B: { label: 'B', desc: 'Favorable, amb enumeració d\'esmenes', color: '#B8861F', bg: '#F4EBD3', text: 'L\'Informe Parcial de Recepció es considera amb qualificació B, FAVORABLE amb les esmenes a corregir enumerades a continuació.' },
  C: { label: 'C', desc: 'Desfavorable, amb enumeració d\'esmenes', color: '#A8331F', bg: '#F2DCD5', text: 'L\'Informe Parcial de Recepció es considera amb qualificació C, DESFAVORABLE amb les esmenes a corregir enumerades a continuació.' },
};

const ESTATS_PROJECTE = {
  pendent_revisio: { label: 'Pendent revisió', color: '#6B6660', bg: '#E8E5DF' },
  en_revisio: { label: 'En revisió', color: '#B8861F', bg: '#F4EBD3' },
  informe_emes: { label: 'Informe emès', color: '#2D6B3E', bg: '#E3EEDE' },
  esmenes: { label: 'Esmenes pendents', color: '#A8331F', bg: '#F2DCD5' },
  recepcio: { label: 'En recepció', color: '#5C4F8C', bg: '#E8E2F0' },
  tancat: { label: 'Tancat', color: '#1A1816', bg: '#E8E5DF' },
};

function uid() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 7); }
function todayISO() { return new Date().toISOString().slice(0, 10); }
function fmtDate(d) { if (!d) return '—'; try { return new Date(d).toLocaleDateString('ca-ES', { day: '2-digit', month: 'long', year: 'numeric' }); } catch { return '—'; } }
function fmtDateShort(d) { if (!d) return '—'; try { return new Date(d).toLocaleDateString('ca-ES', { day: '2-digit', month: '2-digit', year: 'numeric' }); } catch { return '—'; } }
function fmtMoney(v) { return new Intl.NumberFormat('ca-ES', { style: 'currency', currency: 'EUR' }).format(v); }

function diesEntre(a, b) {
  if (!a || !b) return null;
  return Math.floor((new Date(b) - new Date(a)) / 86400000);
}

function termini(dataInici, diesTotal = 20) {
  if (!dataInici) return null;
  const transcorreguts = diesEntre(dataInici, todayISO());
  const restants = diesTotal - transcorreguts;
  return { transcorreguts, restants, total: diesTotal };
}

function progressChecklist(respostes) {
  let total = 0, fets = 0;
  CHECKLIST_OFICIAL.forEach(s => s.items.forEach(it => {
    total++;
    if (respostes[it.id]?.estat && respostes[it.id].estat !== 'pending') fets++;
  }));
  return { total, fets, pct: total ? Math.round(fets * 100 / total) : 0 };
}

function comptesChecklist(respostes) {
  const c = { ok: 0, warn: 0, ko: 0, na: 0 };
  CHECKLIST_OFICIAL.forEach(s => s.items.forEach(it => {
    const r = respostes[it.id];
    if (r && c[r.estat] !== undefined) c[r.estat]++;
  }));
  return c;
}

// Suggereix qualificació en funció dels comptes
function suggereixQualificacio(respostes) {
  const c = comptesChecklist(respostes);
  if (c.ko === 0 && c.warn === 0) return 'A';
  if (c.ko === 0 && c.warn > 0) return 'B';
  if (c.ko > 0 && c.ko <= 3) return 'C';
  return 'D';
}

function suggereixQualificacioIPR(respostes) {
  const c = comptesChecklist(respostes);
  if (c.ko === 0 && c.warn === 0) return 'A';
  if (c.ko === 0) return 'B';
  return 'C';
}

// =============================================================================
// MAIN
// =============================================================================
export default function App() {
  const [projectes, setProjectes] = useState([]);
  const [vista, setVista] = useState('llistat');
  const [seleccionatId, setSeleccionatId] = useState(null);
  const [carregant, setCarregant] = useState(true);
  const [mostraNou, setMostraNou] = useState(false);

  useEffect(() => { carrega(); }, []);

  async function carrega() {
    try {
      const r = await window.storage.get('projectes:v2');
      if (r?.value) {
        const llegits = JSON.parse(r.value);
        // Migració: assegura tasquesAdmin als projectes antics
        const migrats = llegits.map(p => p.tasquesAdmin ? p : { ...p, tasquesAdmin: tasquesAdminPerDefecte() });
        setProjectes(migrats);
      }
    } catch (e) { /* sense dades */ }
    setCarregant(false);
  }

  async function persisteix(nous) {
    setProjectes(nous);
    try { await window.storage.set('projectes:v2', JSON.stringify(nous)); }
    catch (e) { console.error('Error desant', e); }
  }

  function crea(dades) {
    const p = {
      id: uid(),
      ...dades,
      estat: 'pendent_revisio',
      createdAt: new Date().toISOString(),
      informeParcial: null,
      ipr: null,
      documents: [],
      tasquesAdmin: tasquesAdminPerDefecte(),
    };
    persisteix([p, ...projectes]);
    setSeleccionatId(p.id);
    setVista('detall');
    setMostraNou(false);
  }

  function actualitza(id, fn) {
    persisteix(projectes.map(p => p.id === id ? fn(p) : p));
  }

  function elimina(id) {
    persisteix(projectes.filter(p => p.id !== id));
    if (seleccionatId === id) { setSeleccionatId(null); setVista('llistat'); }
  }

  const seleccionat = projectes.find(p => p.id === seleccionatId);

  return (
    <div className="min-h-screen w-full" style={{ background: '#F5F1EA', color: '#1A1816', fontFamily: '"DM Sans", system-ui, sans-serif' }}>
      <FontImport />

      <Header
        vista={vista}
        onLlistat={() => { setVista('llistat'); setSeleccionatId(null); }}
        onVademecum={() => { setVista('vademecum'); setSeleccionatId(null); }}
        n={projectes.length}
      />

      <main className="max-w-6xl mx-auto px-6 py-10">
        {carregant ? (
          <div className="text-center py-20" style={{ color: '#9A938A' }}>Carregant…</div>
        ) : vista === 'llistat' ? (
          <Llistat
            projectes={projectes}
            onObrir={(id) => { setSeleccionatId(id); setVista('detall'); }}
            onNou={() => setMostraNou(true)}
            onElimina={elimina}
          />
        ) : vista === 'detall' && seleccionat ? (
          <Detall
            projecte={seleccionat}
            onActualitza={(fn) => actualitza(seleccionat.id, fn)}
            onTorna={() => { setVista('llistat'); setSeleccionatId(null); }}
            onElimina={() => elimina(seleccionat.id)}
          />
        ) : vista === 'vademecum' ? (
          <Vademecum />
        ) : (
          <div className="text-center py-20" style={{ color: '#9A938A' }}>Sense projecte seleccionat</div>
        )}
      </main>

      {mostraNou && <Nou onCrea={crea} onTanca={() => setMostraNou(false)} />}

      <footer className="max-w-6xl mx-auto px-6 py-8 text-xs" style={{ color: '#9A938A', borderTop: '1px solid rgba(26,24,22,0.08)' }}>
        SEMAFOR · Eina REP de Semàfors · Ajuntament de Barcelona · Dades emmagatzemades localment
      </footer>
    </div>
  );
}

// =============================================================================
// FONTS
// =============================================================================
function FontImport() {
  return (
    <style>{`
      @import url('https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,400;9..144,500;9..144,700&family=DM+Sans:wght@400;500;700&family=JetBrains+Mono:wght@400;500&display=swap');
      .font-display { font-family: 'Fraunces', Georgia, serif; font-optical-sizing: auto; }
      .font-mono { font-family: 'JetBrains Mono', ui-monospace, monospace; }
      input, textarea, select { font-family: inherit; }
      input:focus, textarea:focus, select:focus { outline: none; box-shadow: 0 0 0 2px rgba(26,24,22,0.15); }
      .btn-ink { background: #1A1816; color: #F5F1EA; }
      .btn-ink:hover { background: #2A2826; }
      .btn-ghost:hover { background: rgba(26,24,22,0.05); }
      details > summary { list-style: none; cursor: pointer; }
      details > summary::-webkit-details-marker { display: none; }
    `}</style>
  );
}

// =============================================================================
// HEADER
// =============================================================================
function Header({ vista, onLlistat, onVademecum, n }) {
  return (
    <header style={{ borderBottom: '1px solid rgba(26,24,22,0.6)' }}>
      <div className="max-w-6xl mx-auto px-6 py-5 flex items-center justify-between">
        <button onClick={onLlistat} className="flex items-baseline gap-3 text-left">
          <div className="flex items-center gap-1.5">
            <div style={{ width: 8, height: 8, borderRadius: '50%', background: '#A8331F' }} />
            <div style={{ width: 8, height: 8, borderRadius: '50%', background: '#B8861F' }} />
            <div style={{ width: 8, height: 8, borderRadius: '50%', background: '#2D6B3E' }} />
          </div>
          <h1 className="font-display text-2xl font-medium tracking-tight">SEMAFOR</h1>
          <span className="font-mono text-xs uppercase tracking-widest hidden sm:inline" style={{ color: '#6B6660' }}>REP · Ajuntament BCN</span>
        </button>
        <nav className="flex items-center gap-2">
          <button
            onClick={onLlistat}
            className={`px-3 py-1.5 text-sm rounded-sm flex items-center gap-2 ${vista !== 'vademecum' ? 'btn-ink' : 'btn-ghost'}`}
          >
            <Building size={14} /> Projectes
            {n > 0 && <span className="font-mono text-xs opacity-70">{n}</span>}
          </button>
          <button
            onClick={onVademecum}
            className={`px-3 py-1.5 text-sm rounded-sm flex items-center gap-2 ${vista === 'vademecum' ? 'btn-ink' : 'btn-ghost'}`}
          >
            <Book size={14} /> Vademècum
          </button>
        </nav>
      </div>
    </header>
  );
}

// =============================================================================
// LLISTAT
// =============================================================================
function Llistat({ projectes, onObrir, onNou, onElimina }) {
  const [q, setQ] = useState('');
  const [filtre, setFiltre] = useState('all');

  const filtrats = useMemo(() => {
    return projectes.filter(p => {
      if (filtre !== 'all' && p.estat !== filtre) return false;
      if (!q) return true;
      const x = q.toLowerCase();
      return [p.nom, p.codiNatura, p.districte, p.cruilla].filter(Boolean).some(v => v.toLowerCase().includes(x));
    });
  }, [projectes, q, filtre]);

  return (
    <div>
      <div className="mb-10">
        <div className="font-mono text-xs uppercase tracking-widest mb-3" style={{ color: '#6B6660' }}>
          Espai Públic · Semàfors
        </div>
        <h2 className="font-display text-5xl font-medium tracking-tight leading-none mb-3">
          Projectes en revisió
        </h2>
        <p className="text-base max-w-xl" style={{ color: '#6B6660' }}>
          Validació tècnica, control de terminis i emissió d'Informes Parcials i Informes Parcials de Recepció (IPR).
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-3 mb-6 pb-6" style={{ borderBottom: '1px solid rgba(26,24,22,0.12)' }}>
        <div className="flex items-center gap-2 px-3 py-2 flex-1 min-w-[240px]" style={{ background: 'white', border: '1px solid rgba(26,24,22,0.15)' }}>
          <Search size={14} style={{ color: '#6B6660' }} />
          <input type="text" placeholder="Cerca per codi Natura, nom, districte, cruïlla…"
            value={q} onChange={e => setQ(e.target.value)} className="bg-transparent flex-1 text-sm" />
        </div>
        <select value={filtre} onChange={e => setFiltre(e.target.value)}
          className="px-3 py-2 text-sm font-mono"
          style={{ background: 'white', border: '1px solid rgba(26,24,22,0.15)' }}>
          <option value="all">Tots els estats</option>
          {Object.entries(ESTATS_PROJECTE).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
        </select>
        <button onClick={onNou} className="btn-ink px-4 py-2 text-sm flex items-center gap-2">
          <Plus size={14} /> Nou projecte
        </button>
      </div>

      {filtrats.length === 0 ? (
        <Buit onNou={onNou} teProjectes={projectes.length > 0} />
      ) : (
        <div className="space-y-px" style={{ background: 'rgba(26,24,22,0.12)', border: '1px solid rgba(26,24,22,0.12)' }}>
          {filtrats.map(p => <Fila key={p.id} p={p} onObrir={() => onObrir(p.id)} onElimina={() => onElimina(p.id)} />)}
        </div>
      )}
    </div>
  );
}

function Buit({ onNou, teProjectes }) {
  return (
    <div className="text-center py-20 px-6" style={{ background: 'white', border: '1px dashed rgba(26,24,22,0.2)' }}>
      <div className="inline-flex items-center justify-center w-12 h-12 mb-4" style={{ border: '1px solid rgba(26,24,22,0.2)' }}>
        <ClipboardCheck size={20} style={{ color: '#6B6660' }} />
      </div>
      <h3 className="font-display text-2xl font-medium mb-2">
        {teProjectes ? 'Sense resultats' : 'Encara no hi ha projectes'}
      </h3>
      <p className="text-sm mb-6 max-w-md mx-auto" style={{ color: '#6B6660' }}>
        {teProjectes ? 'Prova amb un altre filtre o cerca.' : 'Crea el primer projecte per començar a registrar la revisió i emetre informes.'}
      </p>
      {!teProjectes && (
        <button onClick={onNou} className="btn-ink px-4 py-2 text-sm inline-flex items-center gap-2">
          <Plus size={14} /> Nou projecte
        </button>
      )}
    </div>
  );
}

function Fila({ p, onObrir, onElimina }) {
  const estat = ESTATS_PROJECTE[p.estat];
  const term = p.dataSeparata && !p.informeParcial?.emes ? termini(p.dataSeparata, 20) : null;
  const termIPR = p.dataSolicitudIPR && !p.ipr?.emes ? termini(p.dataSolicitudIPR, 20) : null;
  const alerta = (term && term.restants <= 5) || (termIPR && termIPR.restants <= 5);
  const cAdmin = comptesAdmin(p.tasquesAdmin);

  return (
    <div className="px-5 py-4 flex items-center gap-4 group" style={{ background: 'white' }}>
      <button onClick={onObrir} className="flex-1 flex items-center gap-4 text-left">
        <div className="font-mono text-xs px-2 py-1 whitespace-nowrap" style={{ background: '#F0EBE2', color: '#6B6660' }}>
          {p.codiNatura || '—'}
        </div>
        <div className="flex-1 min-w-0">
          <div className="font-display text-lg font-medium truncate">{p.nom}</div>
          <div className="flex items-center gap-3 text-xs mt-0.5" style={{ color: '#6B6660' }}>
            {p.districte && <span className="truncate flex items-center gap-1"><MapPin size={11} />{p.districte}</span>}
            {p.cruilla && <span className="truncate font-mono">{p.cruilla}</span>}
          </div>
        </div>
        {cAdmin.pendents > 0 && (
          <span className="font-mono text-xs px-2 py-1 flex items-center gap-1 whitespace-nowrap"
            title={`${cAdmin.pendents} tasques administratives pendents`}
            style={{ background: '#F4EBD3', color: '#B8861F' }}>
            <ClipboardCheck size={11} />
            {cAdmin.fets}/{cAdmin.total}
          </span>
        )}
        {alerta && (
          <span className="font-mono text-xs px-2 py-1 flex items-center gap-1" style={{ background: '#F2DCD5', color: '#A8331F' }}>
            <Clock size={11} />
            {term ? `${term.restants}d` : `${termIPR.restants}d`}
          </span>
        )}
        <span className="font-mono text-xs px-2 py-1 whitespace-nowrap" style={{ background: estat.bg, color: estat.color }}>
          {estat.label}
        </span>
        <ChevronRight size={16} style={{ color: '#9A938A' }} />
      </button>
      <button
        onClick={() => { if (confirm(`Eliminar el projecte "${p.nom}"?`)) onElimina(); }}
        className="opacity-0 group-hover:opacity-100 p-1.5 btn-ghost"
        title="Eliminar"
      >
        <Trash2 size={14} style={{ color: '#A8331F' }} />
      </button>
    </div>
  );
}

// =============================================================================
// NOU PROJECTE
// =============================================================================
function Nou({ onCrea, onTanca }) {
  const [f, setF] = useState({
    nom: '', codiNatura: '', districte: DISTRICTES[1], cruilla: '',
    operadorMunicipal: '', redactor: '',
    dataSeparata: todayISO(),
    superficie: '',
  });

  function envia() {
    if (!f.nom.trim()) { alert('Cal indicar el nom del projecte'); return; }
    onCrea({ ...f, superficie: f.superficie ? Number(f.superficie) : null });
  }

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-16 px-4 overflow-auto"
      style={{ background: 'rgba(26,24,22,0.4)' }} onClick={onTanca}>
      <div className="w-full max-w-2xl mb-8" style={{ background: '#F5F1EA', border: '1px solid #1A1816' }} onClick={e => e.stopPropagation()}>
        <div className="px-6 py-4 flex items-center justify-between" style={{ borderBottom: '1px solid rgba(26,24,22,0.15)' }}>
          <h3 className="font-display text-2xl font-medium">Nou projecte</h3>
          <button onClick={onTanca} className="p-1.5 btn-ghost"><XCircle size={18} /></button>
        </div>
        <div className="p-6 space-y-4">
          <Camp etiqueta="Nom del projecte *">
            <input className="w-full px-3 py-2 bg-white" style={{ border: '1px solid rgba(26,24,22,0.15)' }}
              value={f.nom} onChange={e => setF({ ...f, nom: e.target.value })}
              placeholder='Ex. "Guanyem espai per a vianants — Carrer Balmes"' />
          </Camp>
          <div className="grid grid-cols-2 gap-4">
            <Camp etiqueta="Codi Natura">
              <input className="w-full px-3 py-2 bg-white font-mono text-sm" style={{ border: '1px solid rgba(26,24,22,0.15)' }}
                value={f.codiNatura} onChange={e => setF({ ...f, codiNatura: e.target.value })} placeholder="ACT26-00042" />
            </Camp>
            <Camp etiqueta="Districte">
              <select className="w-full px-3 py-2 bg-white" style={{ border: '1px solid rgba(26,24,22,0.15)' }}
                value={f.districte} onChange={e => setF({ ...f, districte: e.target.value })}>
                {DISTRICTES.map(d => <option key={d} value={d}>{d}</option>)}
              </select>
            </Camp>
          </div>
          <Camp etiqueta="Cruïlla / àmbit">
            <input className="w-full px-3 py-2 bg-white" style={{ border: '1px solid rgba(26,24,22,0.15)' }}
              value={f.cruilla} onChange={e => setF({ ...f, cruilla: e.target.value })}
              placeholder="Ex. Travessera de Gràcia / Carrer Verdi" />
          </Camp>
          <div className="grid grid-cols-2 gap-4">
            <Camp etiqueta="Operador municipal">
              <input className="w-full px-3 py-2 bg-white" style={{ border: '1px solid rgba(26,24,22,0.15)' }}
                value={f.operadorMunicipal} onChange={e => setF({ ...f, operadorMunicipal: e.target.value })} placeholder="BIMSA, BSAV, BSM..." />
            </Camp>
            <Camp etiqueta="Redactor del projecte">
              <input className="w-full px-3 py-2 bg-white" style={{ border: '1px solid rgba(26,24,22,0.15)' }}
                value={f.redactor} onChange={e => setF({ ...f, redactor: e.target.value })} />
            </Camp>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <Camp etiqueta="Data de recepció de la separata">
              <input type="date" className="w-full px-3 py-2 bg-white font-mono text-sm" style={{ border: '1px solid rgba(26,24,22,0.15)' }}
                value={f.dataSeparata} onChange={e => setF({ ...f, dataSeparata: e.target.value })} />
            </Camp>
            <Camp etiqueta="Superfície d'obra (m²)">
              <input type="number" min="0" className="w-full px-3 py-2 bg-white font-mono text-sm" style={{ border: '1px solid rgba(26,24,22,0.15)' }}
                value={f.superficie} onChange={e => setF({ ...f, superficie: e.target.value })} placeholder="Per partida INCA" />
            </Camp>
          </div>
        </div>
        <div className="px-6 py-4 flex justify-end gap-2" style={{ borderTop: '1px solid rgba(26,24,22,0.15)' }}>
          <button onClick={onTanca} className="px-4 py-2 text-sm btn-ghost">Cancel·la</button>
          <button onClick={envia} className="btn-ink px-4 py-2 text-sm">Crea projecte</button>
        </div>
      </div>
    </div>
  );
}

function Camp({ etiqueta, children }) {
  return (
    <label className="block">
      <div className="font-mono text-xs uppercase tracking-wider mb-1.5" style={{ color: '#6B6660' }}>{etiqueta}</div>
      {children}
    </label>
  );
}

// =============================================================================
// DETALL PROJECTE
// =============================================================================
function Detall({ projecte, onActualitza, onTorna, onElimina }) {
  const [tab, setTab] = useState('resum');

  return (
    <div>
      <button onClick={onTorna} className="flex items-center gap-2 text-sm mb-6 btn-ghost px-2 py-1 -ml-2" style={{ color: '#6B6660' }}>
        <ArrowLeft size={14} /> Tots els projectes
      </button>

      <CapçaleraProjecte projecte={projecte} onActualitza={onActualitza} />

      <div className="flex gap-6 mt-8 mb-6 border-b overflow-x-auto" style={{ borderColor: 'rgba(26,24,22,0.15)' }}>
        {[
          { id: 'resum', label: 'Resum', icon: Hash },
          { id: 'parcial', label: 'Informe Parcial (revisió)', icon: ClipboardCheck },
          { id: 'ipr', label: 'IPR (recepció)', icon: ShieldCheck },
          { id: 'documents', label: 'Documents', icon: FileSignature },
        ].map(t => {
          const Ic = t.icon;
          return (
            <button key={t.id} onClick={() => setTab(t.id)}
              className="pb-3 -mb-px flex items-center gap-2 text-sm whitespace-nowrap"
              style={{
                color: tab === t.id ? '#1A1816' : '#9A938A',
                borderBottom: tab === t.id ? '2px solid #1A1816' : '2px solid transparent',
                fontWeight: tab === t.id ? 500 : 400,
              }}>
              <Ic size={14} /> {t.label}
            </button>
          );
        })}
      </div>

      {tab === 'resum' && <Resum projecte={projecte} onActualitza={onActualitza} />}
      {tab === 'parcial' && <FaseRevisio projecte={projecte} onActualitza={onActualitza} />}
      {tab === 'ipr' && <FaseRecepcio projecte={projecte} onActualitza={onActualitza} />}
      {tab === 'documents' && <Documents projecte={projecte} onActualitza={onActualitza} />}
    </div>
  );
}

function CapçaleraProjecte({ projecte, onActualitza }) {
  const estat = ESTATS_PROJECTE[projecte.estat];

  return (
    <div>
      <div className="flex items-baseline justify-between gap-4 flex-wrap">
        <div className="min-w-0">
          <div className="font-mono text-xs uppercase tracking-widest mb-2" style={{ color: '#6B6660' }}>
            Codi Natura {projecte.codiNatura || '—'} · {projecte.districte || 'Districte —'}
          </div>
          <h2 className="font-display text-4xl font-medium tracking-tight leading-tight">{projecte.nom}</h2>
        </div>
        <select
          value={projecte.estat}
          onChange={e => onActualitza(p => ({ ...p, estat: e.target.value }))}
          className="px-3 py-2 text-sm font-mono"
          style={{ background: estat.bg, color: estat.color, border: `1px solid ${estat.color}` }}>
          {Object.entries(ESTATS_PROJECTE).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
        </select>
      </div>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-x-6 gap-y-3 mt-6 text-sm">
        <Meta etiqueta="Cruïlla" valor={projecte.cruilla} />
        <Meta etiqueta="Operador" valor={projecte.operadorMunicipal} />
        <Meta etiqueta="Redactor" valor={projecte.redactor} />
        <Meta etiqueta="Superfície" valor={projecte.superficie ? `${projecte.superficie} m²` : null} />
      </div>
    </div>
  );
}

function Meta({ etiqueta, valor }) {
  return (
    <div>
      <div className="font-mono text-xs uppercase tracking-wider mb-1" style={{ color: '#9A938A' }}>{etiqueta}</div>
      <div className="truncate">{valor || <span style={{ color: '#9A938A' }}>—</span>}</div>
    </div>
  );
}

// =============================================================================
// RESUM
// =============================================================================
function Resum({ projecte, onActualitza }) {
  const ip = projecte.informeParcial;
  const ipr = projecte.ipr;

  const progParcial = ip ? progressChecklist(ip.respostes || {}) : null;
  const progIPR = ipr ? progressChecklist(ipr.respostes || {}) : null;

  const termRevisio = projecte.dataSeparata && !ip?.emes ? termini(projecte.dataSeparata, 20) : null;
  const termIPR = projecte.dataSolicitudIPR && !ipr?.emes ? termini(projecte.dataSolicitudIPR, 20) : null;

  const partida = partidaINCA(projecte.superficie);

  return (
    <div className="space-y-6">
      <div className="grid md:grid-cols-3 gap-6">
        <Card titol="Informe Parcial">
          {ip ? (
            <div>
              <div className="flex items-baseline gap-3 mb-2">
                {ip.qualificacio && <Pastilla q={ip.qualificacio} mena="projecte" />}
                <span className="text-sm" style={{ color: '#6B6660' }}>{ip.emes ? `Emès ${fmtDateShort(ip.dataEmissio)}` : 'En curs'}</span>
              </div>
              <div className="font-display text-4xl font-medium leading-none mb-2 tabular-nums">
                {progParcial.pct}<span className="text-2xl" style={{ color: '#6B6660' }}>%</span>
              </div>
              <div className="text-xs mb-3" style={{ color: '#6B6660' }}>{progParcial.fets} de {progParcial.total} ítems</div>
              <Barra pct={progParcial.pct} />
            </div>
          ) : (
            <div className="text-sm" style={{ color: '#6B6660' }}>Sense iniciar. Vés a la pestanya <strong>Informe Parcial</strong>.</div>
          )}
        </Card>

        <Card titol="Informe Parcial de Recepció">
          {ipr ? (
            <div>
              <div className="flex items-baseline gap-3 mb-2">
                {ipr.qualificacio && <Pastilla q={ipr.qualificacio} mena="ipr" />}
                <span className="text-sm" style={{ color: '#6B6660' }}>{ipr.emes ? `Emès ${fmtDateShort(ipr.dataEmissio)}` : 'En curs'}</span>
              </div>
              <div className="font-display text-4xl font-medium leading-none mb-2 tabular-nums">
                {progIPR.pct}<span className="text-2xl" style={{ color: '#6B6660' }}>%</span>
              </div>
              <div className="text-xs mb-3" style={{ color: '#6B6660' }}>{progIPR.fets} de {progIPR.total} ítems</div>
              <Barra pct={progIPR.pct} />
            </div>
          ) : (
            <div className="text-sm" style={{ color: '#6B6660' }}>Encara no s'ha sol·licitat l'IPR.</div>
          )}
        </Card>

        <Card titol="Documents emesos">
          {projecte.documents?.length ? (
            <div className="space-y-2">
              {projecte.documents.slice(0, 4).map(d => (
                <div key={d.id} className="text-sm flex items-center justify-between gap-2">
                  <span className="truncate">{d.titol}</span>
                  <span className="font-mono text-xs whitespace-nowrap" style={{ color: '#6B6660' }}>{fmtDateShort(d.data)}</span>
                </div>
              ))}
              {projecte.documents.length > 4 && (
                <div className="text-xs pt-1" style={{ color: '#9A938A' }}>+{projecte.documents.length - 4} més</div>
              )}
            </div>
          ) : (
            <div className="text-sm" style={{ color: '#6B6660' }}>Cap document emès encara.</div>
          )}
        </Card>
      </div>

      <TasquesAdministratives projecte={projecte} onActualitza={onActualitza} />

      {(termRevisio || termIPR) && (
        <Card titol="Terminis legals (20 dies)">
          <div className="grid md:grid-cols-2 gap-6">
            {termRevisio && (
              <Termini
                etiqueta="Informe Parcial"
                inici={projecte.dataSeparata}
                term={termRevisio}
                ajuda="20 dies des de recepció de la separata"
              />
            )}
            {termIPR && (
              <Termini
                etiqueta="IPR"
                inici={projecte.dataSolicitudIPR}
                term={termIPR}
                ajuda="20 dies des de la sol·licitud de l'IPR"
              />
            )}
          </div>
          <div className="mt-4 text-xs" style={{ color: '#6B6660' }}>
            Avís: la manca d'emissió en termini implica la conformitat tècnica al projecte (Protocol de Tramitació, art. 1.3.d).
          </div>
        </Card>
      )}

      {projecte.superficie && partida && (
        <Card titol="Partida INCA suggerida">
          <div className="flex items-baseline justify-between gap-4 flex-wrap">
            <div>
              <div className="font-display text-3xl font-medium tabular-nums">{fmtMoney(partida.import)}</div>
              <div className="text-sm mt-1" style={{ color: '#6B6660' }}>
                {partida.descripcio} · superfície d'obra: <strong>{projecte.superficie} m²</strong>
              </div>
            </div>
            <button
              onClick={() => navigator.clipboard.writeText(`${TEXT_PARTIDA_INCA} ${partida.descripcio}) — ${fmtMoney(partida.import)}`)}
              className="btn-ghost px-3 py-1.5 text-xs flex items-center gap-1.5">
              <Copy size={12} /> Copia text de la partida
            </button>
          </div>
        </Card>
      )}
    </div>
  );
}

function Card({ titol, children }) {
  return (
    <div className="p-5" style={{ background: 'white', border: '1px solid rgba(26,24,22,0.12)' }}>
      <div className="font-mono text-xs uppercase tracking-widest mb-4" style={{ color: '#6B6660' }}>{titol}</div>
      {children}
    </div>
  );
}

// =============================================================================
// TASQUES ADMINISTRATIVES — checklist visual al Resum
// =============================================================================
function TasquesAdministratives({ projecte, onActualitza }) {
  const tasques = projecte.tasquesAdmin || tasquesAdminPerDefecte();
  const c = comptesAdmin(tasques);

  function toggle(id) {
    onActualitza(p => {
      const llista = (p.tasquesAdmin || tasquesAdminPerDefecte()).map(t =>
        t.id === id ? { ...t, fet: !t.fet, dataFet: !t.fet ? todayISO() : null } : t
      );
      return { ...p, tasquesAdmin: llista };
    });
  }

  function setObs(id, observacions) {
    onActualitza(p => {
      const llista = (p.tasquesAdmin || tasquesAdminPerDefecte()).map(t =>
        t.id === id ? { ...t, observacions } : t
      );
      return { ...p, tasquesAdmin: llista };
    });
  }

  return (
    <Card titol={`Tasques administratives · ${c.fets}/${c.total}`}>
      <div className="space-y-px" style={{ background: 'rgba(26,24,22,0.08)' }}>
        {TASQUES_ADMIN.map(def => {
          const t = tasques.find(x => x.id === def.id) || { fet: false, observacions: '' };
          return (
            <div key={def.id} className="px-4 py-3 flex items-start gap-3" style={{ background: 'white' }}>
              <button
                onClick={() => toggle(def.id)}
                className="mt-0.5 flex-shrink-0"
                title={t.fet ? 'Marcar com a pendent' : 'Marcar com a fet'}
                style={{
                  width: 18, height: 18,
                  border: `1.5px solid ${t.fet ? '#2D6B3E' : 'rgba(26,24,22,0.3)'}`,
                  background: t.fet ? '#2D6B3E' : 'white',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                }}>
                {t.fet && <Check size={12} style={{ color: 'white' }} />}
              </button>
              <div className="flex-1 min-w-0">
                <div className="text-sm leading-snug" style={{ textDecoration: t.fet ? 'line-through' : 'none', color: t.fet ? '#9A938A' : '#1A1816' }}>
                  {def.label}
                </div>
                {t.fet && t.dataFet && (
                  <div className="font-mono text-xs mt-0.5" style={{ color: '#9A938A' }}>Fet {fmtDateShort(t.dataFet)}</div>
                )}
                <input
                  type="text"
                  value={t.observacions || ''}
                  onChange={e => setObs(def.id, e.target.value)}
                  placeholder="Observacions (opcional)"
                  className="w-full mt-1.5 px-2 py-1 text-xs bg-transparent"
                  style={{ border: '1px solid rgba(26,24,22,0.1)' }} />
              </div>
            </div>
          );
        })}
      </div>
      {c.pendents > 0 && (
        <div className="mt-3 text-xs" style={{ color: '#B8861F' }}>
          {c.pendents} {c.pendents === 1 ? 'tasca pendent' : 'tasques pendents'}.
        </div>
      )}
    </Card>
  );
}

function Barra({ pct }) {
  return (
    <div className="h-1.5" style={{ background: '#F0EBE2' }}>
      <div className="h-full transition-all" style={{ width: `${pct}%`, background: pct === 100 ? '#2D6B3E' : '#1A1816' }} />
    </div>
  );
}

function Pastilla({ q, mena }) {
  const cfg = mena === 'ipr' ? QUALIFICACIONS_IPR[q] : QUALIFICACIONS_PROJECTE[q];
  if (!cfg) return null;
  return (
    <span className="font-mono text-xs px-2 py-1 inline-flex items-center gap-1"
      style={{ background: cfg.bg, color: cfg.color, border: `1px solid ${cfg.color}` }}>
      Qualificació {cfg.label}
    </span>
  );
}

function Termini({ etiqueta, inici, term, ajuda }) {
  const restants = term.restants;
  const color = restants < 0 ? '#A8331F' : restants <= 5 ? '#B8861F' : '#2D6B3E';
  const bg = restants < 0 ? '#F2DCD5' : restants <= 5 ? '#F4EBD3' : '#E3EEDE';
  const pctTermini = Math.max(0, Math.min(100, (term.transcorreguts / term.total) * 100));

  return (
    <div>
      <div className="flex items-baseline justify-between mb-2">
        <span className="font-mono text-xs uppercase tracking-wider" style={{ color: '#6B6660' }}>{etiqueta}</span>
        <span className="font-mono text-xs px-2 py-0.5" style={{ background: bg, color }}>
          {restants < 0 ? `${-restants} dies vençut` : `${restants} dies restants`}
        </span>
      </div>
      <div className="font-display text-2xl font-medium leading-none mb-2 tabular-nums">
        {term.transcorreguts}<span className="text-base" style={{ color: '#6B6660' }}>/{term.total} dies</span>
      </div>
      <div className="h-1.5 mb-2" style={{ background: '#F0EBE2' }}>
        <div className="h-full" style={{ width: `${pctTermini}%`, background: color }} />
      </div>
      <div className="text-xs" style={{ color: '#9A938A' }}>
        Inici: {fmtDateShort(inici)} · {ajuda}
      </div>
    </div>
  );
}

// =============================================================================
// FASE REVISIÓ — Informe Parcial
// =============================================================================
function FaseRevisio({ projecte, onActualitza }) {
  const ip = projecte.informeParcial;

  function inicia() {
    onActualitza(p => ({ ...p, informeParcial: { id: uid(), respostes: {}, dataInici: todayISO(), emes: false } }));
  }

  function actualitzaResposta(itemId, estat, observacions) {
    onActualitza(p => {
      const ipa = { ...(p.informeParcial || {}) };
      ipa.respostes = {
        ...ipa.respostes,
        [itemId]: { estat, observacions: observacions ?? ipa.respostes?.[itemId]?.observacions ?? '' }
      };
      return { ...p, informeParcial: ipa };
    });
  }

  if (!ip) {
    return (
      <Iniciar
        titol="Iniciar Informe Parcial"
        descripcio="20 dies des de la recepció de la separata. Classificació A / B / C / D segons el Protocol."
        onInicia={inicia}
      />
    );
  }

  return (
    <ChecklistEditor
      projecte={projecte}
      respostes={ip.respostes || {}}
      onResposta={actualitzaResposta}
      mena="projecte"
      informe={ip}
      onActualitzaInforme={(fn) => onActualitza(p => ({ ...p, informeParcial: fn(p.informeParcial) }))}
      titol="Informe Parcial"
    />
  );
}

// =============================================================================
// FASE RECEPCIÓ — IPR
// =============================================================================
function FaseRecepcio({ projecte, onActualitza }) {
  const ipr = projecte.ipr;

  function inicia() {
    const data = projecte.dataSolicitudIPR || todayISO();
    onActualitza(p => ({
      ...p,
      dataSolicitudIPR: data,
      ipr: { id: uid(), respostes: {}, dataInici: todayISO(), emes: false, esmenes: [] },
      estat: 'recepcio',
    }));
  }

  function actualitzaResposta(itemId, estat, observacions) {
    onActualitza(p => {
      const i = { ...(p.ipr || {}) };
      i.respostes = {
        ...i.respostes,
        [itemId]: { estat, observacions: observacions ?? i.respostes?.[itemId]?.observacions ?? '' }
      };
      return { ...p, ipr: i };
    });
  }

  if (!ipr) {
    return (
      <Iniciar
        titol="Iniciar Informe Parcial de Recepció"
        descripcio="20 dies des de la sol·licitud de l'IPR per part de l'ESTE. Classificació A / B / C."
        onInicia={inicia}
      />
    );
  }

  return (
    <ChecklistEditor
      projecte={projecte}
      respostes={ipr.respostes || {}}
      onResposta={actualitzaResposta}
      mena="ipr"
      informe={ipr}
      onActualitzaInforme={(fn) => onActualitza(p => ({ ...p, ipr: fn(p.ipr) }))}
      titol="Informe Parcial de Recepció"
    />
  );
}

function Iniciar({ titol, descripcio, onInicia }) {
  return (
    <div className="text-center py-16 px-6" style={{ background: 'white', border: '1px dashed rgba(26,24,22,0.2)' }}>
      <ClipboardCheck size={24} style={{ color: '#6B6660' }} className="mx-auto mb-3" />
      <h3 className="font-display text-2xl font-medium mb-2">{titol}</h3>
      <p className="text-sm mb-6 max-w-md mx-auto" style={{ color: '#6B6660' }}>{descripcio}</p>
      <button onClick={onInicia} className="btn-ink px-4 py-2 text-sm inline-flex items-center gap-2">
        <Plus size={14} /> Iniciar
      </button>
    </div>
  );
}

// =============================================================================
// EDITOR CHECKLIST + GENERACIÓ INFORME
// =============================================================================
function ChecklistEditor({ projecte, respostes, onResposta, mena, informe, onActualitzaInforme, titol }) {
  const [editaInforme, setEditaInforme] = useState(false);
  const prog = progressChecklist(respostes);
  const sugQ = mena === 'ipr' ? suggereixQualificacioIPR(respostes) : suggereixQualificacio(respostes);
  const qualifs = mena === 'ipr' ? QUALIFICACIONS_IPR : QUALIFICACIONS_PROJECTE;

  return (
    <div>
      <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
        <div>
          <div className="font-display text-2xl font-medium">{titol}</div>
          <div className="text-xs font-mono" style={{ color: '#6B6660' }}>
            Iniciat {fmtDateShort(informe.dataInici)} · {informe.emes ? `Emès ${fmtDateShort(informe.dataEmissio)}` : 'En curs'}
          </div>
        </div>
        <div className="flex items-center gap-3">
          <div className="w-32 h-1.5" style={{ background: '#F0EBE2' }}>
            <div className="h-full" style={{ width: `${prog.pct}%`, background: prog.pct === 100 ? '#2D6B3E' : '#1A1816' }} />
          </div>
          <span className="font-mono text-xs tabular-nums">{prog.fets}/{prog.total}</span>
          <button
            onClick={() => setEditaInforme(!editaInforme)}
            className="btn-ink px-3 py-1.5 text-xs flex items-center gap-1.5">
            <FileText size={12} /> {editaInforme ? 'Tornar al checklist' : 'Redactar informe'}
          </button>
        </div>
      </div>

      {editaInforme ? (
        <RedactorInforme
          projecte={projecte}
          informe={informe}
          mena={mena}
          respostes={respostes}
          sugQ={sugQ}
          onActualitza={onActualitzaInforme}
        />
      ) : (
        <div>
          <div className="mb-4 p-3 flex items-center justify-between flex-wrap gap-3"
            style={{ background: '#F0EBE2', border: '1px solid rgba(26,24,22,0.1)' }}>
            <div className="text-sm">
              Qualificació suggerida segons checklist: <Pastilla q={sugQ} mena={mena} />
            </div>
            <div className="text-xs" style={{ color: '#6B6660' }}>{qualifs[sugQ].desc}</div>
          </div>

          <div className="space-y-3">
            {CHECKLIST_OFICIAL.map(s => (
              <SeccioChecklist key={s.codi} seccio={s} respostes={respostes} onResposta={onResposta} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function SeccioChecklist({ seccio, respostes, onResposta }) {
  const [obert, setObert] = useState(true);
  const fet = seccio.items.filter(it => respostes[it.id]?.estat && respostes[it.id].estat !== 'pending').length;

  return (
    <div style={{ background: 'white', border: '1px solid rgba(26,24,22,0.12)' }}>
      <button onClick={() => setObert(!obert)}
        className="w-full px-5 py-3 flex items-center justify-between text-left btn-ghost">
        <div className="flex items-center gap-3">
          {obert ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
          <span className="font-mono text-xs px-2 py-0.5" style={{ background: '#1A1816', color: '#F5F1EA' }}>{seccio.codi}</span>
          <span className="font-display text-lg font-medium">{seccio.titol}</span>
        </div>
        <span className="font-mono text-xs tabular-nums" style={{ color: '#6B6660' }}>{fet}/{seccio.items.length}</span>
      </button>
      {obert && (
        <div style={{ borderTop: '1px solid rgba(26,24,22,0.08)' }}>
          {seccio.items.map(item => (
            <ItemChecklist key={item.id} item={item} resposta={respostes[item.id]}
              onResposta={(estat, obs) => onResposta(item.id, estat, obs)} />
          ))}
        </div>
      )}
    </div>
  );
}

function ItemChecklist({ item, resposta, onResposta }) {
  const estat = resposta?.estat || 'pending';
  const [mostraObs, setMostraObs] = useState(!!resposta?.observacions);

  return (
    <div className="px-5 py-3" style={{ borderBottom: '1px solid rgba(26,24,22,0.06)' }}>
      <div className="flex items-start gap-4">
        <div className="flex gap-1 pt-0.5">
          {['ok', 'warn', 'ko', 'na'].map(s => {
            const cfg = ESTATS_ITEM[s];
            const Ic = cfg.icon;
            const actiu = estat === s;
            return (
              <button key={s} title={cfg.label}
                onClick={() => onResposta(actiu ? 'pending' : s, resposta?.observacions)}
                className="p-1.5 transition-all"
                style={{
                  background: actiu ? cfg.bg : 'transparent',
                  border: `1px solid ${actiu ? cfg.color : 'rgba(26,24,22,0.12)'}`,
                  color: actiu ? cfg.color : '#9A938A',
                }}>
                <Ic size={14} />
              </button>
            );
          })}
        </div>
        <div className="flex-1 min-w-0">
          <div className="text-sm leading-snug">{item.criteri}</div>
          <div className="flex items-center gap-3 mt-1">
            <span className="font-mono text-xs" style={{ color: '#9A938A' }}>{item.id}</span>
            <button onClick={() => setMostraObs(!mostraObs)} className="text-xs btn-ghost px-1.5 py-0.5" style={{ color: '#6B6660' }}>
              {resposta?.observacions ? '✎ Observació' : '+ Observació'}
            </button>
          </div>
          {mostraObs && (
            <textarea value={resposta?.observacions || ''}
              onChange={e => onResposta(estat, e.target.value)}
              placeholder="Anotació, motiu de l'observació, referència a plànol/memòria…"
              className="w-full mt-2 px-3 py-2 text-sm bg-white"
              style={{ border: '1px solid rgba(26,24,22,0.15)', minHeight: 60 }} />
          )}
        </div>
      </div>
    </div>
  );
}

// =============================================================================
// REDACTOR D'INFORME
// =============================================================================
function RedactorInforme({ projecte, informe, mena, respostes, sugQ, onActualitza }) {
  const qualifs = mena === 'ipr' ? QUALIFICACIONS_IPR : QUALIFICACIONS_PROJECTE;
  const [qualif, setQualif] = useState(informe.qualificacio || sugQ);
  const [destinatari, setDestinatari] = useState(informe.destinatari || 'Cap del Departament d\'Informació de Projectes i Recepcions');
  const [signant, setSignant] = useState(informe.signant || 'El Tècnic');
  const [notes, setNotes] = useState(informe.notes || '');
  const [copiat, setCopiat] = useState(false);

  // Recull observacions i no conformitats
  const obs = useMemo(() => {
    const ko = [], warn = [];
    CHECKLIST_OFICIAL.forEach(sec => sec.items.forEach(it => {
      const r = respostes[it.id];
      if (!r) return;
      if (r.estat === 'ko') ko.push({ id: it.id, criteri: it.criteri, obs: r.observacions, sec: sec.titol });
      if (r.estat === 'warn') warn.push({ id: it.id, criteri: it.criteri, obs: r.observacions, sec: sec.titol });
    }));
    return { ko, warn };
  }, [respostes]);

  const text = useMemo(() => generaTextInforme({
    projecte, mena, qualif, destinatari, signant, notes, obs, dataEmissio: informe.dataEmissio || todayISO()
  }), [projecte, mena, qualif, destinatari, signant, notes, obs, informe.dataEmissio]);

  function emet() {
    if (!confirm(`Emetre l'informe amb qualificació ${qualif}?\n\nUn cop emès, es podrà tornar a editar però se'n guardarà una còpia als documents.`)) return;
    const dataEmissio = todayISO();
    const docId = uid();
    const titol = mena === 'ipr' ? `IPR — ${qualif}` : `Informe Parcial — ${qualif}`;

    onActualitza(prev => ({
      ...prev,
      qualificacio: qualif,
      destinatari, signant, notes,
      emes: true,
      dataEmissio,
    }));

    // Afegim als documents del projecte
    setTimeout(() => {
      const event = new CustomEvent('semafor:adddoc', {
        detail: { id: docId, titol, data: dataEmissio, mena, qualif, contingut: text }
      });
      window.dispatchEvent(event);
    }, 0);
  }

  function copia() {
    navigator.clipboard.writeText(text);
    setCopiat(true);
    setTimeout(() => setCopiat(false), 1500);
  }

  function descarrega() {
    const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    const base = (projecte.codiNatura || projecte.nom).replace(/\W+/g, '_');
    a.href = url;
    a.download = `${mena === 'ipr' ? 'IPR' : 'Informe_Parcial'}_${base}_${qualif}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="grid md:grid-cols-2 gap-6">
      <div>
        <div className="font-mono text-xs uppercase tracking-widest mb-3" style={{ color: '#6B6660' }}>Configuració</div>
        <div className="p-5 space-y-4" style={{ background: 'white', border: '1px solid rgba(26,24,22,0.12)' }}>
          <Camp etiqueta="Qualificació">
            <div className="grid grid-cols-2 gap-2">
              {Object.keys(qualifs).map(k => {
                const cfg = qualifs[k];
                const actiu = qualif === k;
                return (
                  <button key={k} onClick={() => setQualif(k)}
                    className="px-3 py-2 text-left text-xs transition-all"
                    style={{
                      background: actiu ? cfg.bg : 'white',
                      border: `1px solid ${actiu ? cfg.color : 'rgba(26,24,22,0.15)'}`,
                      color: actiu ? cfg.color : '#1A1816',
                    }}>
                    <div className="font-mono font-medium">Qualif. {cfg.label}</div>
                    <div className="text-xs mt-0.5" style={{ opacity: 0.8 }}>{cfg.desc}</div>
                  </button>
                );
              })}
            </div>
            {qualif !== sugQ && (
              <div className="mt-2 text-xs flex items-center gap-1.5" style={{ color: '#B8861F' }}>
                <AlertTriangle size={12} /> Suggeriment del checklist: <strong>{sugQ}</strong>
              </div>
            )}
          </Camp>

          <Camp etiqueta="Destinatari (a l'atenció de)">
            <input value={destinatari} onChange={e => setDestinatari(e.target.value)}
              className="w-full px-3 py-2 bg-white text-sm" style={{ border: '1px solid rgba(26,24,22,0.15)' }} />
          </Camp>

          <Camp etiqueta="Signant">
            <input value={signant} onChange={e => setSignant(e.target.value)}
              className="w-full px-3 py-2 bg-white text-sm" style={{ border: '1px solid rgba(26,24,22,0.15)' }} />
          </Camp>

          <Camp etiqueta="Notes addicionals (opcional)">
            <textarea value={notes} onChange={e => setNotes(e.target.value)}
              placeholder="Text lliure que s'afegirà abans de les conclusions"
              className="w-full px-3 py-2 bg-white text-sm" style={{ border: '1px solid rgba(26,24,22,0.15)', minHeight: 80 }} />
          </Camp>

          <div className="grid grid-cols-2 gap-3 text-xs pt-2" style={{ borderTop: '1px solid rgba(26,24,22,0.08)', color: '#6B6660' }}>
            <div><strong>{obs.ko.length}</strong> no compleixen</div>
            <div><strong>{obs.warn.length}</strong> observacions</div>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-2">
          <button onClick={copia} className="btn-ghost px-3 py-2 text-sm flex items-center justify-center gap-2"
            style={{ border: '1px solid rgba(26,24,22,0.15)' }}>
            {copiat ? <Check size={14} /> : <Copy size={14} />}
            {copiat ? 'Copiat' : 'Copia'}
          </button>
          <button onClick={descarrega} className="btn-ghost px-3 py-2 text-sm flex items-center justify-center gap-2"
            style={{ border: '1px solid rgba(26,24,22,0.15)' }}>
            <Download size={14} /> Descarrega .txt
          </button>
        </div>
        <button onClick={emet} className="w-full mt-2 btn-ink px-4 py-2 text-sm flex items-center justify-center gap-2">
          <FileSignature size={14} /> Emetre informe i arxivar
        </button>
      </div>

      <div>
        <div className="font-mono text-xs uppercase tracking-widest mb-3" style={{ color: '#6B6660' }}>Vista prèvia</div>
        <pre className="p-5 text-sm whitespace-pre-wrap"
          style={{ background: 'white', border: '1px solid rgba(26,24,22,0.12)', fontFamily: '"DM Sans", sans-serif', lineHeight: 1.6, maxHeight: 700, overflow: 'auto' }}>
{text}
        </pre>
      </div>
    </div>
  );
}

// =============================================================================
// GENERACIÓ DEL TEXT DE L'INFORME
// =============================================================================
function generaTextInforme({ projecte, mena, qualif, destinatari, signant, notes, obs, dataEmissio }) {
  const qualifs = mena === 'ipr' ? QUALIFICACIONS_IPR : QUALIFICACIONS_PROJECTE;
  const cfg = qualifs[qualif];
  const titulInforme = mena === 'ipr' ? 'INFORME PARCIAL DE RECEPCIÓ' : 'INFORME PARCIAL';

  const districteCurt = projecte.districte ? projecte.districte.replace(/^\d+\s*—\s*/, '').toUpperCase() : '—';

  let txt = '';

  // Capçalera
  txt += `${destinatari}\n`;
  txt += `Gerència Ad. d'Infraestructures i Mobilitat — Ecologia, Urbanisme i Mobilitat\n`;
  txt += `Ajuntament de Barcelona\n\n`;

  // Cos de presentació
  if (mena === 'ipr') {
    txt += `En relació a la recepció de les obres del projecte "${projecte.nom}" al districte de ${districteCurt}`;
  } else {
    txt += `En relació a la revisió del projecte "${projecte.nom}" al districte de ${districteCurt}`;
  }
  if (projecte.codiNatura) txt += `, corresponent a codi Natura ${projecte.codiNatura}`;
  txt += `, hem d'informar del següent:\n\n`;

  txt += `Pel que es requereix a Serveis afectats de la xarxa semafòrica i de regulació dinàmica del trànsit.\n\n`;

  // No conformitats
  if (obs.ko.length > 0) {
    txt += mena === 'ipr' ? `ESMENES A CORREGIR\n` : `INCOMPLIMENTS DETECTATS\n`;
    txt += `${'─'.repeat(60)}\n`;
    obs.ko.forEach((o, i) => {
      txt += `${i + 1}. [${o.id}] ${o.criteri.replace(/\?$/, '')}\n`;
      if (o.obs) txt += `   → ${o.obs}\n`;
    });
    txt += `\n`;
  }

  // Observacions
  if (obs.warn.length > 0) {
    txt += `OBSERVACIONS\n`;
    txt += `${'─'.repeat(60)}\n`;
    obs.warn.forEach((o, i) => {
      txt += `${i + 1}. [${o.id}] ${o.criteri.replace(/\?$/, '')}\n`;
      if (o.obs) txt += `   → ${o.obs}\n`;
    });
    txt += `\n`;
  }

  // Partida INCA
  const partida = partidaINCA(projecte.superficie);
  if (partida && mena !== 'ipr') {
    txt += `PARTIDA INCA APLICABLE\n${'─'.repeat(60)}\n`;
    txt += `Superfície d'obra: ${projecte.superficie} m². Partida d'actualització i gestió d'inventaris ${partida.descripcio}: ${fmtMoney(partida.import)}.\n\n`;
  }

  // Notes lliures
  if (notes.trim()) {
    txt += `${notes.trim()}\n\n`;
  }

  // Conclusions
  txt += `CONCLUSIONS\n${'─'.repeat(60)}\n`;
  txt += `${cfg.text}\n\n\n`;

  // Signatura
  txt += `Signat: Barcelona, ${fmtDate(dataEmissio)}\n${signant}\n`;

  return txt;
}

// =============================================================================
// DOCUMENTS
// =============================================================================
function Documents({ projecte, onActualitza }) {
  const [previa, setPrevia] = useState(null);

  // Listener per afegir documents des del redactor
  useEffect(() => {
    function handler(e) {
      const doc = e.detail;
      onActualitza(p => ({ ...p, documents: [...(p.documents || []), doc] }));
      setPrevia(doc);
    }
    window.addEventListener('semafor:adddoc', handler);
    return () => window.removeEventListener('semafor:adddoc', handler);
  }, [onActualitza]);

  function elimina(id) {
    if (!confirm('Eliminar aquest document?')) return;
    onActualitza(p => ({ ...p, documents: (p.documents || []).filter(d => d.id !== id) }));
    if (previa?.id === id) setPrevia(null);
  }

  function descarrega(d) {
    const blob = new Blob([d.contingut], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    const base = (projecte.codiNatura || projecte.nom).replace(/\W+/g, '_');
    a.href = url;
    a.download = `${d.titol.replace(/\W+/g, '_')}_${base}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  }

  function copia(text) {
    navigator.clipboard.writeText(text);
  }

  const docs = projecte.documents || [];

  return (
    <div className="grid md:grid-cols-2 gap-6">
      <div>
        <div className="font-mono text-xs uppercase tracking-widest mb-3" style={{ color: '#6B6660' }}>Documents emesos</div>
        {docs.length ? (
          <div className="space-y-px" style={{ background: 'rgba(26,24,22,0.12)' }}>
            {docs.map(d => (
              <div key={d.id} className="px-4 py-3 flex items-center gap-3" style={{ background: 'white' }}>
                <FileText size={14} style={{ color: '#6B6660' }} />
                <div className="flex-1 min-w-0">
                  <div className="text-sm truncate font-medium">{d.titol}</div>
                  <div className="font-mono text-xs" style={{ color: '#9A938A' }}>{fmtDateShort(d.data)}</div>
                </div>
                <button onClick={() => setPrevia(d)} className="text-xs btn-ghost px-2 py-1">Veure</button>
                <button onClick={() => descarrega(d)} className="p-1.5 btn-ghost" title="Descarrega"><Download size={13} /></button>
                <button onClick={() => elimina(d.id)} className="p-1.5 btn-ghost" title="Elimina"><Trash2 size={13} style={{ color: '#A8331F' }} /></button>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-sm py-8 px-4 text-center" style={{ background: 'white', border: '1px dashed rgba(26,24,22,0.2)', color: '#6B6660' }}>
            Encara no s'ha emès cap document. Quan emetis un Informe Parcial o un IPR, apareixeran aquí.
          </div>
        )}
      </div>

      <div>
        <div className="font-mono text-xs uppercase tracking-widest mb-3 flex items-center justify-between" style={{ color: '#6B6660' }}>
          <span>Vista prèvia</span>
          {previa && (
            <button onClick={() => copia(previa.contingut)} className="btn-ghost px-2 py-1 normal-case tracking-normal flex items-center gap-1.5 text-xs">
              <Copy size={12} /> Copia
            </button>
          )}
        </div>
        {previa ? (
          <pre className="p-5 text-sm whitespace-pre-wrap"
            style={{ background: 'white', border: '1px solid rgba(26,24,22,0.12)', fontFamily: '"DM Sans", sans-serif', lineHeight: 1.6, maxHeight: 700, overflow: 'auto' }}>
{previa.contingut}
          </pre>
        ) : (
          <div className="text-sm py-12 px-4 text-center" style={{ background: 'white', border: '1px dashed rgba(26,24,22,0.2)', color: '#6B6660' }}>
            Selecciona un document per previsualitzar-lo.
          </div>
        )}
      </div>
    </div>
  );
}

// =============================================================================
// VADEMÈCUM
// =============================================================================
function Vademecum() {
  const [q, setQ] = useState('');
  const [cat, setCat] = useState('all');

  const cats = useMemo(() => {
    const set = new Set(VADEMECUM.map(v => v.cat));
    return ['all', ...Array.from(set)];
  }, []);

  const filtrats = useMemo(() => {
    return VADEMECUM.filter(v => {
      if (cat !== 'all' && v.cat !== cat) return false;
      if (!q) return true;
      const x = q.toLowerCase();
      return v.titol.toLowerCase().includes(x) || v.text.toLowerCase().includes(x) || v.ref.toLowerCase().includes(x);
    });
  }, [q, cat]);

  return (
    <div>
      <div className="mb-10">
        <div className="font-mono text-xs uppercase tracking-widest mb-3" style={{ color: '#6B6660' }}>
          Referència tècnica
        </div>
        <h2 className="font-display text-5xl font-medium tracking-tight leading-none mb-3">
          Vademècum
        </h2>
        <p className="text-base max-w-xl" style={{ color: '#6B6660' }}>
          Criteris generals de semaforització de l'Ajuntament de Barcelona. Direcció de Serveis de Mobilitat.
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-3 mb-6 pb-6" style={{ borderBottom: '1px solid rgba(26,24,22,0.12)' }}>
        <div className="flex items-center gap-2 px-3 py-2 flex-1 min-w-[240px]" style={{ background: 'white', border: '1px solid rgba(26,24,22,0.15)' }}>
          <Search size={14} style={{ color: '#6B6660' }} />
          <input type="text" placeholder="Cerca per paraula clau, títol, referència…"
            value={q} onChange={e => setQ(e.target.value)} className="bg-transparent flex-1 text-sm" />
        </div>
        <select value={cat} onChange={e => setCat(e.target.value)}
          className="px-3 py-2 text-sm font-mono"
          style={{ background: 'white', border: '1px solid rgba(26,24,22,0.15)' }}>
          {cats.map(c => <option key={c} value={c}>{c === 'all' ? 'Totes les categories' : c}</option>)}
        </select>
      </div>

      <div className="space-y-3">
        {filtrats.map((v, i) => (
          <div key={i} className="p-5" style={{ background: 'white', border: '1px solid rgba(26,24,22,0.12)' }}>
            <div className="flex items-baseline gap-3 mb-2 flex-wrap">
              <span className="font-mono text-xs px-2 py-1" style={{ background: '#1A1816', color: '#F5F1EA' }}>{v.ref}</span>
              <span className="font-mono text-xs uppercase tracking-wider" style={{ color: '#6B6660' }}>{v.cat}</span>
            </div>
            <h3 className="font-display text-xl font-medium mb-2">{v.titol}</h3>
            <p className="text-sm leading-relaxed" style={{ color: '#3A3833' }}>{v.text}</p>
          </div>
        ))}
        {filtrats.length === 0 && (
          <div className="text-center py-12 text-sm" style={{ color: '#6B6660' }}>Cap resultat.</div>
        )}
      </div>
    </div>
  );
}
