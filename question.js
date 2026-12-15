window.QUESTIONS = [
{realm:"Whispering Woods",topic:"Logika Matematika",icon:"🌲",npc:"Elder Oak",artifact:"Forest Sigil",intro:"Penjaga hutan menguji pemahamanmu tentang implikasi dan ekuivalensi.",challenges:[
{type:"mcq",title:"Implikasi",q:"Jika p bernilai benar dan q bernilai salah, nilai p → q adalah ...",opts:["Benar","Salah","Tidak dapat ditentukan"],a:1,hint:"Implikasi hanya salah pada satu kondisi.",explain:"p → q salah ketika p benar dan q salah."},
{type:"mcq",title:"Kontraposisi",q:"Kontraposisi dari p → q adalah ...",opts:["q → p","¬p → ¬q","¬q → ¬p"],a:2,hint:"Tukar posisi p dan q, lalu negasikan keduanya.",explain:"Kontraposisi p → q adalah ¬q → ¬p."},
{type:"short",title:"Biimplikasi",q:"Jika p dan q sama-sama bernilai salah, apakah p ↔ q bernilai benar atau salah? Ketik: benar/salah.",answer:"benar",hint:"Biimplikasi benar ketika kedua nilai kebenarannya sama.",explain:"Karena p dan q sama-sama salah, p ↔ q bernilai benar."}
]},
{realm:"Kingdom of Sets",topic:"Teori Himpunan",icon:"🏰",npc:"Princess Venn",artifact:"Venn Gem",intro:"Buka gerbang kerajaan dengan menyelesaikan persoalan anggota himpunan.",challenges:[
{type:"mcq",title:"Irisan Himpunan",q:"A = {1,2,3,4} dan B = {2,4,6}. Hasil A ∩ B adalah ...",opts:["{1,3}","{2,4}","{1,2,3,4,6}"],a:1,hint:"Irisan adalah anggota yang terdapat di kedua himpunan.",ex:"Anggota yang sama pada A dan B adalah 2 dan 4."},
{type:"short",title:"Gabungan Himpunan",q:"A = {a,b,c} dan B = {b,c,d}. Berapa banyak anggota A ∪ B? Masukkan angka.",answer:"4",hint:"Gabungkan semua anggota dan hitung yang berbeda saja.",ex:"A ∪ B = {a,b,c,d}, jadi banyak anggotanya 4."},
{type:"mcq",title:"Komplemen",q:"S = {1,2,3,4,5,6} dan A = {2,4,6}. Komplemen A terhadap S adalah ...",opts:["{2,4,6}","{1,3,5}","{1,2,3}"],a:1,hint:"Ambil anggota semesta yang tidak ada di A.",ex:"S\\A = {1,3,5}."}
]},
{realm:"Graph Valley",topic:"Teori Graf",icon:"🌉",npc:"Path Keeper",artifact:"Graph Compass",intro:"Temukan jalur paling efisien dan pahami hubungan antar simpul.",challenges:[
{type:"mcq",title:"Lintasan Terpendek",q:"Graf memiliki sisi A–B, A–C, B–D, dan C–D. Berapa sisi pada lintasan terpendek dari A ke D?",opts:["1 sisi","2 sisi","3 sisi"],a:1,hint:"Coba telusuri A–B–D.",ex:"A–B–D atau A–C–D memiliki 2 sisi."},
{type:"short",title:"Derajat Simpul",q:"Sebuah simpul terhubung dengan 3 sisi. Berapa derajat simpul tersebut?",answer:"3",hint:"Derajat adalah jumlah sisi yang menempel pada simpul.",ex:"Ada 3 sisi yang bersisian dengan simpul tersebut, jadi derajatnya 3."},
{type:"mcq",title:"Graf Terhubung",q:"Graf disebut terhubung apabila ...",opts:["Semua simpul memiliki derajat sama","Setiap pasangan simpul memiliki lintasan penghubung","Graf tidak memiliki sisi"],a:1,hint:"Perhatikan apakah semua simpul dapat saling dicapai melalui lintasan.",ex:"Graf terhubung memiliki lintasan antara setiap pasangan simpul."}
]},
{realm:"Cipher Dungeon",topic:"Kriptografi Caesar dan Modulo",icon:"🔐",npc:"Cipher Sage",artifact:"Cipher Rune",intro:"Pecahkan kode dan gunakan operasi modulo untuk membuka ruang rahasia.",challenges:[
{type:"short",title:"Enkripsi Caesar",q:"Dengan Caesar shift +3, huruf C dienkripsi menjadi huruf apa?",answer:"F",hint:"Geser tiga posisi ke depan dari C.",ex:"C → D → E → F."},
{type:"short",title:"Operasi Modulo",q:"Berapakah 27 mod 5? Masukkan angka.",answer:"2",hint:"Modulo adalah sisa pembagian.",ex:"27 = 5 × 5 + 2, jadi sisanya 2."},
{type:"mcq",title:"Dekripsi Caesar",q:"Jika ciphertext adalah D dan pergeseran enkripsi +3, plaintext-nya adalah ...",opts:["A","B","G"],a:0,hint:"Untuk dekripsi, geser huruf tiga posisi ke belakang.",ex:"D digeser mundur tiga posisi menjadi A."}
]},
{realm:"Hashing Forge",topic:"Hash dan Validasi ISBN",icon:"⚒️",npc:"Forge Master",artifact:"Checksum Core",intro:"Buktikan bahwa data dapat diperiksa melalui fungsi hash dan digit pemeriksa ISBN.",challenges:[
{type:"mcq",title:"Fungsi Hash",q:"Dalam hash table, fungsi hash digunakan untuk ...",opts:["Mengubah key menjadi indeks/lokasi penyimpanan","Menghapus semua data yang sama","Menyusun data berdasarkan abjad"],a:0,hint:"Fungsi hash membantu menentukan lokasi data.",explain:"Fungsi hash memetakan key menjadi nilai hash atau indeks pada tabel."},
{type:"mcq",title:"Collision",q:"Collision terjadi ketika ...",opts:["Tabel hash kosong","Dua key berbeda menghasilkan indeks yang sama","Semua key menghasilkan indeks berbeda"],a:1,hint:"Bayangkan dua data diarahkan ke slot yang sama.",explain:"Collision adalah kondisi dua atau lebih key dipetakan ke indeks hash yang sama."},
{type:"short",title:"ISBN-13",q:"Digit pemeriksa ISBN-13 untuk 978030640615? adalah ... Masukkan satu angka.",answer:"7",hint:"Gunakan bobot bergantian 1 dan 3 pada 12 digit pertama.",explain:"Jumlah berbobotnya 93. Digit pemeriksa = (10 − 3) mod 10 = 7."}
]},
{realm:"Boolean Kingdom",topic:"Aljabar Boolean",icon:"⚙️",npc:"Automaton",artifact:"Logic Core",intro:"Aktifkan mesin kerajaan dengan memahami gerbang dan hukum Boolean.",challenges:[
{type:"mcq",title:"Gerbang AND",q:"Jika A = 1 dan B = 0, hasil A · B adalah ...",opts:["0","1","Tidak terdefinisi"],a:0,hint:"AND menghasilkan 1 hanya jika kedua input bernilai 1.",explain:"1 AND 0 menghasilkan 0."},
{type:"mcq",title:"Hukum Absorpsi",q:"Sederhanakan ekspresi A(A + B).",opts:["A","B","A + B"],a:0,hint:"Gunakan hukum absorpsi Boolean.",explain:"A(A+B) = A."},
{type:"short",title:"Hukum Komplemen",q:"Dalam aljabar Boolean, A + A' = ? Masukkan 0 atau 1.",answer:"1",hint:"Variabel OR dengan komplemennya selalu bernilai benar.",explain:"A + A' = 1."}
]}
];