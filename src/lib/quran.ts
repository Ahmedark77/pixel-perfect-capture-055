export type Surah = {
  id: number;
  name: string;
  arabic: string;
  english: string;
  ayahs: number;
  revelation: "Meccan" | "Medinan";
};

/** Complete surah metadata from AlQuran Cloud (alquran.cloud). */
export const SURAHS: Surah[] = [
  {
    "id": 1,
    "name": "Al-Faatiha",
    "arabic": "سُورَةُ ٱلْفَاتِحَةِ",
    "english": "The Opening",
    "ayahs": 7,
    "revelation": "Meccan"
  },
  {
    "id": 2,
    "name": "Al-Baqara",
    "arabic": "سُورَةُ البَقَرَةِ",
    "english": "The Cow",
    "ayahs": 286,
    "revelation": "Medinan"
  },
  {
    "id": 3,
    "name": "Aal-i-Imraan",
    "arabic": "سُورَةُ آلِ عِمۡرَانَ",
    "english": "The Family of Imraan",
    "ayahs": 200,
    "revelation": "Medinan"
  },
  {
    "id": 4,
    "name": "An-Nisaa",
    "arabic": "سُورَةُ النِّسَاءِ",
    "english": "The Women",
    "ayahs": 176,
    "revelation": "Medinan"
  },
  {
    "id": 5,
    "name": "Al-Maaida",
    "arabic": "سُورَةُ المَائـِدَةِ",
    "english": "The Table",
    "ayahs": 120,
    "revelation": "Medinan"
  },
  {
    "id": 6,
    "name": "Al-An'aam",
    "arabic": "سُورَةُ الأَنۡعَامِ",
    "english": "The Cattle",
    "ayahs": 165,
    "revelation": "Meccan"
  },
  {
    "id": 7,
    "name": "Al-A'raaf",
    "arabic": "سُورَةُ الأَعۡرَافِ",
    "english": "The Heights",
    "ayahs": 206,
    "revelation": "Meccan"
  },
  {
    "id": 8,
    "name": "Al-Anfaal",
    "arabic": "سُورَةُ الأَنفَالِ",
    "english": "The Spoils of War",
    "ayahs": 75,
    "revelation": "Medinan"
  },
  {
    "id": 9,
    "name": "At-Tawba",
    "arabic": "سُورَةُ التَّوۡبَةِ",
    "english": "The Repentance",
    "ayahs": 129,
    "revelation": "Medinan"
  },
  {
    "id": 10,
    "name": "Yunus",
    "arabic": "سُورَةُ يُونُسَ",
    "english": "Jonas",
    "ayahs": 109,
    "revelation": "Meccan"
  },
  {
    "id": 11,
    "name": "Hud",
    "arabic": "سُورَةُ هُودٍ",
    "english": "Hud",
    "ayahs": 123,
    "revelation": "Meccan"
  },
  {
    "id": 12,
    "name": "Yusuf",
    "arabic": "سُورَةُ يُوسُفَ",
    "english": "Joseph",
    "ayahs": 111,
    "revelation": "Meccan"
  },
  {
    "id": 13,
    "name": "Ar-Ra'd",
    "arabic": "سُورَةُ الرَّعۡدِ",
    "english": "The Thunder",
    "ayahs": 43,
    "revelation": "Medinan"
  },
  {
    "id": 14,
    "name": "Ibrahim",
    "arabic": "سُورَةُ إِبۡرَاهِيمَ",
    "english": "Abraham",
    "ayahs": 52,
    "revelation": "Meccan"
  },
  {
    "id": 15,
    "name": "Al-Hijr",
    "arabic": "سُورَةُ الحِجۡرِ",
    "english": "The Rock",
    "ayahs": 99,
    "revelation": "Meccan"
  },
  {
    "id": 16,
    "name": "An-Nahl",
    "arabic": "سُورَةُ النَّحۡلِ",
    "english": "The Bee",
    "ayahs": 128,
    "revelation": "Meccan"
  },
  {
    "id": 17,
    "name": "Al-Israa",
    "arabic": "سُورَةُ الإِسۡرَاءِ",
    "english": "The Night Journey",
    "ayahs": 111,
    "revelation": "Meccan"
  },
  {
    "id": 18,
    "name": "Al-Kahf",
    "arabic": "سُورَةُ الكَهۡفِ",
    "english": "The Cave",
    "ayahs": 110,
    "revelation": "Meccan"
  },
  {
    "id": 19,
    "name": "Maryam",
    "arabic": "سُورَةُ مَرۡيَمَ",
    "english": "Mary",
    "ayahs": 98,
    "revelation": "Meccan"
  },
  {
    "id": 20,
    "name": "Taa-Haa",
    "arabic": "سُورَةُ طه",
    "english": "Taa-Haa",
    "ayahs": 135,
    "revelation": "Meccan"
  },
  {
    "id": 21,
    "name": "Al-Anbiyaa",
    "arabic": "سُورَةُ الأَنبِيَاءِ",
    "english": "The Prophets",
    "ayahs": 112,
    "revelation": "Meccan"
  },
  {
    "id": 22,
    "name": "Al-Hajj",
    "arabic": "سُورَةُ الحَجِّ",
    "english": "The Pilgrimage",
    "ayahs": 78,
    "revelation": "Medinan"
  },
  {
    "id": 23,
    "name": "Al-Muminoon",
    "arabic": "سُورَةُ المُؤۡمِنُونَ",
    "english": "The Believers",
    "ayahs": 118,
    "revelation": "Meccan"
  },
  {
    "id": 24,
    "name": "An-Noor",
    "arabic": "سُورَةُ النُّورِ",
    "english": "The Light",
    "ayahs": 64,
    "revelation": "Medinan"
  },
  {
    "id": 25,
    "name": "Al-Furqaan",
    "arabic": "سُورَةُ الفُرۡقَانِ",
    "english": "The Criterion",
    "ayahs": 77,
    "revelation": "Meccan"
  },
  {
    "id": 26,
    "name": "Ash-Shu'araa",
    "arabic": "سُورَةُ الشُّعَرَاءِ",
    "english": "The Poets",
    "ayahs": 227,
    "revelation": "Meccan"
  },
  {
    "id": 27,
    "name": "An-Naml",
    "arabic": "سُورَةُ النَّمۡلِ",
    "english": "The Ant",
    "ayahs": 93,
    "revelation": "Meccan"
  },
  {
    "id": 28,
    "name": "Al-Qasas",
    "arabic": "سُورَةُ القَصَصِ",
    "english": "The Stories",
    "ayahs": 88,
    "revelation": "Meccan"
  },
  {
    "id": 29,
    "name": "Al-Ankaboot",
    "arabic": "سُورَةُ العَنكَبُوتِ",
    "english": "The Spider",
    "ayahs": 69,
    "revelation": "Meccan"
  },
  {
    "id": 30,
    "name": "Ar-Room",
    "arabic": "سُورَةُ الرُّومِ",
    "english": "The Romans",
    "ayahs": 60,
    "revelation": "Meccan"
  },
  {
    "id": 31,
    "name": "Luqman",
    "arabic": "سُورَةُ لُقۡمَانَ",
    "english": "Luqman",
    "ayahs": 34,
    "revelation": "Meccan"
  },
  {
    "id": 32,
    "name": "As-Sajda",
    "arabic": "سُورَةُ السَّجۡدَةِ",
    "english": "The Prostration",
    "ayahs": 30,
    "revelation": "Meccan"
  },
  {
    "id": 33,
    "name": "Al-Ahzaab",
    "arabic": "سُورَةُ الأَحۡزَابِ",
    "english": "The Clans",
    "ayahs": 73,
    "revelation": "Medinan"
  },
  {
    "id": 34,
    "name": "Saba",
    "arabic": "سُورَةُ سَبَإٍ",
    "english": "Sheba",
    "ayahs": 54,
    "revelation": "Meccan"
  },
  {
    "id": 35,
    "name": "Faatir",
    "arabic": "سُورَةُ فَاطِرٍ",
    "english": "The Originator",
    "ayahs": 45,
    "revelation": "Meccan"
  },
  {
    "id": 36,
    "name": "Yaseen",
    "arabic": "سُورَةُ يسٓ",
    "english": "Yaseen",
    "ayahs": 83,
    "revelation": "Meccan"
  },
  {
    "id": 37,
    "name": "As-Saaffaat",
    "arabic": "سُورَةُ الصَّافَّاتِ",
    "english": "Those drawn up in Ranks",
    "ayahs": 182,
    "revelation": "Meccan"
  },
  {
    "id": 38,
    "name": "Saad",
    "arabic": "سُورَةُ صٓ",
    "english": "The letter Saad",
    "ayahs": 88,
    "revelation": "Meccan"
  },
  {
    "id": 39,
    "name": "Az-Zumar",
    "arabic": "سُورَةُ الزُّمَرِ",
    "english": "The Groups",
    "ayahs": 75,
    "revelation": "Meccan"
  },
  {
    "id": 40,
    "name": "Ghafir",
    "arabic": "سُورَةُ غَافِرٍ",
    "english": "The Forgiver",
    "ayahs": 85,
    "revelation": "Meccan"
  },
  {
    "id": 41,
    "name": "Fussilat",
    "arabic": "سُورَةُ فُصِّلَتۡ",
    "english": "Explained in detail",
    "ayahs": 54,
    "revelation": "Meccan"
  },
  {
    "id": 42,
    "name": "Ash-Shura",
    "arabic": "سُورَةُ الشُّورَىٰ",
    "english": "Consultation",
    "ayahs": 53,
    "revelation": "Meccan"
  },
  {
    "id": 43,
    "name": "Az-Zukhruf",
    "arabic": "سُورَةُ الزُّخۡرُفِ",
    "english": "Ornaments of gold",
    "ayahs": 89,
    "revelation": "Meccan"
  },
  {
    "id": 44,
    "name": "Ad-Dukhaan",
    "arabic": "سُورَةُ الدُّخَانِ",
    "english": "The Smoke",
    "ayahs": 59,
    "revelation": "Meccan"
  },
  {
    "id": 45,
    "name": "Al-Jaathiya",
    "arabic": "سُورَةُ الجَاثِيَةِ",
    "english": "Crouching",
    "ayahs": 37,
    "revelation": "Meccan"
  },
  {
    "id": 46,
    "name": "Al-Ahqaf",
    "arabic": "سُورَةُ الأَحۡقَافِ",
    "english": "The Dunes",
    "ayahs": 35,
    "revelation": "Meccan"
  },
  {
    "id": 47,
    "name": "Muhammad",
    "arabic": "سُورَةُ مُحَمَّدٍ",
    "english": "Muhammad",
    "ayahs": 38,
    "revelation": "Medinan"
  },
  {
    "id": 48,
    "name": "Al-Fath",
    "arabic": "سُورَةُ الفَتۡحِ",
    "english": "The Victory",
    "ayahs": 29,
    "revelation": "Medinan"
  },
  {
    "id": 49,
    "name": "Al-Hujuraat",
    "arabic": "سُورَةُ الحُجُرَاتِ",
    "english": "The Inner Apartments",
    "ayahs": 18,
    "revelation": "Medinan"
  },
  {
    "id": 50,
    "name": "Qaaf",
    "arabic": "سُورَةُ قٓ",
    "english": "The letter Qaaf",
    "ayahs": 45,
    "revelation": "Meccan"
  },
  {
    "id": 51,
    "name": "Adh-Dhaariyat",
    "arabic": "سُورَةُ الذَّارِيَاتِ",
    "english": "The Winnowing Winds",
    "ayahs": 60,
    "revelation": "Meccan"
  },
  {
    "id": 52,
    "name": "At-Tur",
    "arabic": "سُورَةُ الطُّورِ",
    "english": "The Mount",
    "ayahs": 49,
    "revelation": "Meccan"
  },
  {
    "id": 53,
    "name": "An-Najm",
    "arabic": "سُورَةُ النَّجۡمِ",
    "english": "The Star",
    "ayahs": 62,
    "revelation": "Meccan"
  },
  {
    "id": 54,
    "name": "Al-Qamar",
    "arabic": "سُورَةُ القَمَرِ",
    "english": "The Moon",
    "ayahs": 55,
    "revelation": "Meccan"
  },
  {
    "id": 55,
    "name": "Ar-Rahmaan",
    "arabic": "سُورَةُ الرَّحۡمَٰن",
    "english": "The Beneficent",
    "ayahs": 78,
    "revelation": "Medinan"
  },
  {
    "id": 56,
    "name": "Al-Waaqia",
    "arabic": "سُورَةُ الوَاقِعَةِ",
    "english": "The Inevitable",
    "ayahs": 96,
    "revelation": "Meccan"
  },
  {
    "id": 57,
    "name": "Al-Hadid",
    "arabic": "سُورَةُ الحَدِيدِ",
    "english": "The Iron",
    "ayahs": 29,
    "revelation": "Medinan"
  },
  {
    "id": 58,
    "name": "Al-Mujaadila",
    "arabic": "سُورَةُ المُجَادلَةِ",
    "english": "The Pleading Woman",
    "ayahs": 22,
    "revelation": "Medinan"
  },
  {
    "id": 59,
    "name": "Al-Hashr",
    "arabic": "سُورَةُ الحَشۡرِ",
    "english": "The Exile",
    "ayahs": 24,
    "revelation": "Medinan"
  },
  {
    "id": 60,
    "name": "Al-Mumtahana",
    "arabic": "سُورَةُ المُمۡتَحنَةِ",
    "english": "She that is to be examined",
    "ayahs": 13,
    "revelation": "Medinan"
  },
  {
    "id": 61,
    "name": "As-Saff",
    "arabic": "سُورَةُ الصَّفِّ",
    "english": "The Ranks",
    "ayahs": 14,
    "revelation": "Medinan"
  },
  {
    "id": 62,
    "name": "Al-Jumu'a",
    "arabic": "سُورَةُ الجُمُعَةِ",
    "english": "Friday",
    "ayahs": 11,
    "revelation": "Medinan"
  },
  {
    "id": 63,
    "name": "Al-Munaafiqoon",
    "arabic": "سُورَةُ المُنَافِقُونَ",
    "english": "The Hypocrites",
    "ayahs": 11,
    "revelation": "Medinan"
  },
  {
    "id": 64,
    "name": "At-Taghaabun",
    "arabic": "سُورَةُ التَّغَابُنِ",
    "english": "Mutual Disillusion",
    "ayahs": 18,
    "revelation": "Medinan"
  },
  {
    "id": 65,
    "name": "At-Talaaq",
    "arabic": "سُورَةُ الطَّلَاقِ",
    "english": "Divorce",
    "ayahs": 12,
    "revelation": "Medinan"
  },
  {
    "id": 66,
    "name": "At-Tahrim",
    "arabic": "سُورَةُ التَّحۡرِيمِ",
    "english": "The Prohibition",
    "ayahs": 12,
    "revelation": "Medinan"
  },
  {
    "id": 67,
    "name": "Al-Mulk",
    "arabic": "سُورَةُ المُلۡكِ",
    "english": "The Sovereignty",
    "ayahs": 30,
    "revelation": "Meccan"
  },
  {
    "id": 68,
    "name": "Al-Qalam",
    "arabic": "سُورَةُ القَلَمِ",
    "english": "The Pen",
    "ayahs": 52,
    "revelation": "Meccan"
  },
  {
    "id": 69,
    "name": "Al-Haaqqa",
    "arabic": "سُورَةُ الحَاقَّةِ",
    "english": "The Reality",
    "ayahs": 52,
    "revelation": "Meccan"
  },
  {
    "id": 70,
    "name": "Al-Ma'aarij",
    "arabic": "سُورَةُ المَعَارِجِ",
    "english": "The Ascending Stairways",
    "ayahs": 44,
    "revelation": "Meccan"
  },
  {
    "id": 71,
    "name": "Nooh",
    "arabic": "سُورَةُ نُوحٍ",
    "english": "Noah",
    "ayahs": 28,
    "revelation": "Meccan"
  },
  {
    "id": 72,
    "name": "Al-Jinn",
    "arabic": "سُورَةُ الجِنِّ",
    "english": "The Jinn",
    "ayahs": 28,
    "revelation": "Meccan"
  },
  {
    "id": 73,
    "name": "Al-Muzzammil",
    "arabic": "سُورَةُ المُزَّمِّلِ",
    "english": "The Enshrouded One",
    "ayahs": 20,
    "revelation": "Meccan"
  },
  {
    "id": 74,
    "name": "Al-Muddaththir",
    "arabic": "سُورَةُ المُدَّثِّرِ",
    "english": "The Cloaked One",
    "ayahs": 56,
    "revelation": "Meccan"
  },
  {
    "id": 75,
    "name": "Al-Qiyaama",
    "arabic": "سُورَةُ القِيَامَةِ",
    "english": "The Resurrection",
    "ayahs": 40,
    "revelation": "Meccan"
  },
  {
    "id": 76,
    "name": "Al-Insaan",
    "arabic": "سُورَةُ الإِنسَانِ",
    "english": "Man",
    "ayahs": 31,
    "revelation": "Medinan"
  },
  {
    "id": 77,
    "name": "Al-Mursalaat",
    "arabic": "سُورَةُ المُرۡسَلَاتِ",
    "english": "The Emissaries",
    "ayahs": 50,
    "revelation": "Meccan"
  },
  {
    "id": 78,
    "name": "An-Naba",
    "arabic": "سُورَةُ النَّبَإِ",
    "english": "The Announcement",
    "ayahs": 40,
    "revelation": "Meccan"
  },
  {
    "id": 79,
    "name": "An-Naazi'aat",
    "arabic": "سُورَةُ النَّازِعَاتِ",
    "english": "Those who drag forth",
    "ayahs": 46,
    "revelation": "Meccan"
  },
  {
    "id": 80,
    "name": "Abasa",
    "arabic": "سُورَةُ عَبَسَ",
    "english": "He frowned",
    "ayahs": 42,
    "revelation": "Meccan"
  },
  {
    "id": 81,
    "name": "At-Takwir",
    "arabic": "سُورَةُ التَّكۡوِيرِ",
    "english": "The Overthrowing",
    "ayahs": 29,
    "revelation": "Meccan"
  },
  {
    "id": 82,
    "name": "Al-Infitaar",
    "arabic": "سُورَةُ الانفِطَارِ",
    "english": "The Cleaving",
    "ayahs": 19,
    "revelation": "Meccan"
  },
  {
    "id": 83,
    "name": "Al-Mutaffifin",
    "arabic": "سُورَةُ المُطَفِّفِينَ",
    "english": "Defrauding",
    "ayahs": 36,
    "revelation": "Meccan"
  },
  {
    "id": 84,
    "name": "Al-Inshiqaaq",
    "arabic": "سُورَةُ الانشِقَاقِ",
    "english": "The Splitting Open",
    "ayahs": 25,
    "revelation": "Meccan"
  },
  {
    "id": 85,
    "name": "Al-Burooj",
    "arabic": "سُورَةُ البُرُوجِ",
    "english": "The Constellations",
    "ayahs": 22,
    "revelation": "Meccan"
  },
  {
    "id": 86,
    "name": "At-Taariq",
    "arabic": "سُورَةُ الطَّارِقِ",
    "english": "The Morning Star",
    "ayahs": 17,
    "revelation": "Meccan"
  },
  {
    "id": 87,
    "name": "Al-A'laa",
    "arabic": "سُورَةُ الأَعۡلَىٰ",
    "english": "The Most High",
    "ayahs": 19,
    "revelation": "Meccan"
  },
  {
    "id": 88,
    "name": "Al-Ghaashiya",
    "arabic": "سُورَةُ الغَاشِيَةِ",
    "english": "The Overwhelming",
    "ayahs": 26,
    "revelation": "Meccan"
  },
  {
    "id": 89,
    "name": "Al-Fajr",
    "arabic": "سُورَةُ الفَجۡرِ",
    "english": "The Dawn",
    "ayahs": 30,
    "revelation": "Meccan"
  },
  {
    "id": 90,
    "name": "Al-Balad",
    "arabic": "سُورَةُ البَلَدِ",
    "english": "The City",
    "ayahs": 20,
    "revelation": "Meccan"
  },
  {
    "id": 91,
    "name": "Ash-Shams",
    "arabic": "سُورَةُ الشَّمۡسِ",
    "english": "The Sun",
    "ayahs": 15,
    "revelation": "Meccan"
  },
  {
    "id": 92,
    "name": "Al-Lail",
    "arabic": "سُورَةُ اللَّيۡلِ",
    "english": "The Night",
    "ayahs": 21,
    "revelation": "Meccan"
  },
  {
    "id": 93,
    "name": "Ad-Dhuhaa",
    "arabic": "سُورَةُ الضُّحَىٰ",
    "english": "The Morning Hours",
    "ayahs": 11,
    "revelation": "Meccan"
  },
  {
    "id": 94,
    "name": "Ash-Sharh",
    "arabic": "سُورَةُ الشَّرۡحِ",
    "english": "The Consolation",
    "ayahs": 8,
    "revelation": "Meccan"
  },
  {
    "id": 95,
    "name": "At-Tin",
    "arabic": "سُورَةُ التِّينِ",
    "english": "The Fig",
    "ayahs": 8,
    "revelation": "Meccan"
  },
  {
    "id": 96,
    "name": "Al-Alaq",
    "arabic": "سُورَةُ العَلَقِ",
    "english": "The Clot",
    "ayahs": 19,
    "revelation": "Meccan"
  },
  {
    "id": 97,
    "name": "Al-Qadr",
    "arabic": "سُورَةُ القَدۡرِ",
    "english": "The Power, Fate",
    "ayahs": 5,
    "revelation": "Meccan"
  },
  {
    "id": 98,
    "name": "Al-Bayyina",
    "arabic": "سُورَةُ البَيِّنَةِ",
    "english": "The Evidence",
    "ayahs": 8,
    "revelation": "Medinan"
  },
  {
    "id": 99,
    "name": "Az-Zalzala",
    "arabic": "سُورَةُ الزَّلۡزَلَةِ",
    "english": "The Earthquake",
    "ayahs": 8,
    "revelation": "Medinan"
  },
  {
    "id": 100,
    "name": "Al-Aadiyaat",
    "arabic": "سُورَةُ العَادِيَاتِ",
    "english": "The Chargers",
    "ayahs": 11,
    "revelation": "Meccan"
  },
  {
    "id": 101,
    "name": "Al-Qaari'a",
    "arabic": "سُورَةُ القَارِعَةِ",
    "english": "The Calamity",
    "ayahs": 11,
    "revelation": "Meccan"
  },
  {
    "id": 102,
    "name": "At-Takaathur",
    "arabic": "سُورَةُ التَّكَاثُرِ",
    "english": "Competition",
    "ayahs": 8,
    "revelation": "Meccan"
  },
  {
    "id": 103,
    "name": "Al-Asr",
    "arabic": "سُورَةُ العَصۡرِ",
    "english": "The Declining Day, Epoch",
    "ayahs": 3,
    "revelation": "Meccan"
  },
  {
    "id": 104,
    "name": "Al-Humaza",
    "arabic": "سُورَةُ الهُمَزَةِ",
    "english": "The Traducer",
    "ayahs": 9,
    "revelation": "Meccan"
  },
  {
    "id": 105,
    "name": "Al-Fil",
    "arabic": "سُورَةُ الفِيلِ",
    "english": "The Elephant",
    "ayahs": 5,
    "revelation": "Meccan"
  },
  {
    "id": 106,
    "name": "Quraish",
    "arabic": "سُورَةُ قُرَيۡشٍ",
    "english": "Quraysh",
    "ayahs": 4,
    "revelation": "Meccan"
  },
  {
    "id": 107,
    "name": "Al-Maa'un",
    "arabic": "سُورَةُ المَاعُونِ",
    "english": "Almsgiving",
    "ayahs": 7,
    "revelation": "Meccan"
  },
  {
    "id": 108,
    "name": "Al-Kawthar",
    "arabic": "سُورَةُ الكَوۡثَرِ",
    "english": "Abundance",
    "ayahs": 3,
    "revelation": "Meccan"
  },
  {
    "id": 109,
    "name": "Al-Kaafiroon",
    "arabic": "سُورَةُ الكَافِرُونَ",
    "english": "The Disbelievers",
    "ayahs": 6,
    "revelation": "Meccan"
  },
  {
    "id": 110,
    "name": "An-Nasr",
    "arabic": "سُورَةُ النَّصۡرِ",
    "english": "Divine Support",
    "ayahs": 3,
    "revelation": "Medinan"
  },
  {
    "id": 111,
    "name": "Al-Masad",
    "arabic": "سُورَةُ المَسَدِ",
    "english": "The Palm Fibre",
    "ayahs": 5,
    "revelation": "Meccan"
  },
  {
    "id": 112,
    "name": "Al-Ikhlaas",
    "arabic": "سُورَةُ الإِخۡلَاصِ",
    "english": "Sincerity",
    "ayahs": 4,
    "revelation": "Meccan"
  },
  {
    "id": 113,
    "name": "Al-Falaq",
    "arabic": "سُورَةُ الفَلَقِ",
    "english": "The Dawn",
    "ayahs": 5,
    "revelation": "Meccan"
  },
  {
    "id": 114,
    "name": "An-Naas",
    "arabic": "سُورَةُ النَّاسِ",
    "english": "Mankind",
    "ayahs": 6,
    "revelation": "Meccan"
  }
];
