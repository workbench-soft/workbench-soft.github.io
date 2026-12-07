import type { Arch } from '../types';
import design from './fragments/es-design';
import features from './fragments/es-features';

const arch: Arch = {
  summary:
    'Una sola app de Expo funciona en Android y en la web y guarda cada lista en SQLite en el dispositivo. Una lista compartida también va a Firestore, y la app no tiene servidor propio.',
  parts: [
    {
      name: 'Expo and React Native',
      role: 'una sola base de código para la app de Android y la web, que sirve Firebase Hosting.',
    },
    {
      name: 'SQLite',
      role: 'cada lista y cada artículo en el dispositivo con expo-sqlite, en wasm dentro del navegador.',
    },
    {
      name: 'Firestore',
      role: 'las listas compartidas, los pasillos y los recorridos de las tiendas, tras un acceso anónimo.',
    },
    {
      name: 'Parser de frases y diccionario de emoji',
      role: 'reglas en el teléfono que parten una frase en artículos y eligen emoji y sección.',
    },
    { name: 'OpenStreetMap', role: 'la búsqueda de tiendas, y la tienda donde está el teléfono.' },
    {
      name: 'Wikipedia and Wikidata',
      role: 'la ciudad y sus sitios, leídos a través del Worker de Tripforge cuando responde.',
    },
    { name: 'Coles and Woolworths', role: 'los precios por unidad, leídos de la búsqueda de la web de cada tienda.' },
    { name: 'Google Play', role: 'los anuncios de AdMob y las compras Quitar anuncios y Pro con expo-iap.' },
  ],
  flow: [
    'La persona escribe o dicta los artículos, y el parser los separa.',
    'El teléfono guarda cada artículo en SQLite al momento.',
    'Compartir envía la lista a Firestore y abre un enlace.',
    'El otro teléfono abre el enlace y sigue la lista en Firestore.',
    'Una marca en un teléfono aparece en el otro en 1 o 2 segundos.',
  ],
  links: [
    {
      to: 'tripforge',
      text: 'Un enlace de viaje de Tripforge crea una lista de sitios y una de equipaje. La lista de sitios enlaza de vuelta para planear los vuelos.',
    },
    {
      to: 'guitar-upscale',
      text: 'Una canción de Canciones por aprender se abre en Guitar Upscale para tocar encima.',
    },
    { to: 'Firebase', text: 'Firestore sincroniza las listas compartidas, y Hosting sirve la web.' },
    { to: 'OpenStreetMap', text: 'Nominatim busca una tienda por su nombre, y Overpass encuentra la tienda cercana.' },
    { to: 'Google Play', text: 'AdMob muestra los anuncios, y Play Billing vende Quitar anuncios y Pro.' },
  ],
  design,
  features,
};

export default arch;
