const tracks = [
  { file: '01-iraaday.mp3', artist: 'Rovalio, Abdul Hannan', title: 'Iraaday' },
  { file: '02-chidiya.mp3', artist: 'Vilen', title: 'Chidiya' },
  { file: '03-dooriyan.mp3', artist: 'Dino James, Kaprila', title: 'Dooriyan (feat. Kaprila)' },
  { file: '04-wishlist.mp3', artist: 'Dino James, Kaprila', title: 'Wishlist (feat. Kaprila)' },
  { file: '05-lamhey.mp3', artist: 'Anubha Bajaj', title: 'Lamhey' },
  { file: '06-haaray.mp3', artist: 'Abdul Hannan', title: 'Haaray' },
  { file: '07-bikhra.mp3', artist: 'Abdul Hannan, Rovalio', title: 'Bikhra' },
  { file: '08-liggi.mp3', artist: 'Ritviz', title: 'Liggi' },
  { file: '09-ranjha.mp3', artist: 'Jasleen Royal, B Praak, Romy', title: 'Ranjha (From Shershaah)' },
  { file: '10-mera-safar.mp3', artist: 'Iqlipse Nova', title: 'Mera Safar' },
  { file: '11-ilahi.mp3', artist: 'Pritam, Arijit Singh, Amitabh Bhattacharya', title: 'Ilahi' },
  { file: '12-uff-teri-adaa.mp3', artist: 'Shankar Mahadevan, Alyssa Mendonsa', title: 'Uff Teri Adaa' },
  { file: '13-sadqay.mp3', artist: 'Aashir Wajahat, NAYEL, Nehaal Naseem', title: 'Sadqay' },
  { file: '14-wishes.mp3', artist: 'Hasan Raheem, Umair, Talwiinder', title: 'Wishes' },
  { file: '15-siyah.mp3', artist: 'Abdul Hannan, BAIG', title: 'Siyah' },
  { file: '16-jo-tu-na-mila.mp3', artist: 'Asim Azhar, Kunaal Vermaa', title: 'Jo Tu Na Mila' },
  { file: '17-parkha-na.mp3', artist: 'Sushant KC', title: 'Parkha Na' },
  { file: '18-ishq.mp3', artist: 'Faheem Abdullah, Rauhan Malik, Amir Ameer', title: 'Ishq - From Lost;Found' },
]

export const playlist = tracks.map((track) => ({
  ...track,
  src: '/audio/playlist/' + track.file,
}))
