const tracks = [
  { file: '01 - Rovalio, Abdul Hannan - Iraaday.mp3', artist: 'Rovalio, Abdul Hannan', title: 'Iraaday' },
  { file: '02 - Vilen - Chidiya.mp3', artist: 'Vilen', title: 'Chidiya' },
  { file: '03 - Dino James, Kaprila - Dooriyan (feat. Kaprila).mp3', artist: 'Dino James, Kaprila', title: 'Dooriyan (feat. Kaprila)' },
  { file: '04 - Dino James, Kaprila - Wishlist (feat. Kaprila).mp3', artist: 'Dino James, Kaprila', title: 'Wishlist (feat. Kaprila)' },
  { file: '05 - Anubha Bajaj - Lamhey.mp3', artist: 'Anubha Bajaj', title: 'Lamhey' },
  { file: '06 - Abdul Hannan - Haaray.mp3', artist: 'Abdul Hannan', title: 'Haaray' },
  { file: '07 - Abdul Hannan, Rovalio - Bikhra.mp3', artist: 'Abdul Hannan, Rovalio', title: 'Bikhra' },
  { file: '08 - Ritviz - Liggi.mp3', artist: 'Ritviz', title: 'Liggi' },
  { file: '09 - Jasleen Royal, B Praak, Romy - Ranjha (From Shershaah).mp3', artist: 'Jasleen Royal, B Praak, Romy', title: 'Ranjha (From Shershaah)' },
  { file: '10 - Iqlipse Nova - Mera Safar.mp3', artist: 'Iqlipse Nova', title: 'Mera Safar' },
  { file: '11 - Pritam, Arijit Singh, Amitabh Bhattacharya - Ilahi.mp3', artist: 'Pritam, Arijit Singh, Amitabh Bhattacharya', title: 'Ilahi' },
  { file: '12 - Shankar Mahadevan, Alyssa Mendonsa - Uff Teri Adaa.mp3', artist: 'Shankar Mahadevan, Alyssa Mendonsa', title: 'Uff Teri Adaa' },
  { file: '13 - Aashir Wajahat, NAYEL, Nehaal Naseem - Sadqay.mp3', artist: 'Aashir Wajahat, NAYEL, Nehaal Naseem', title: 'Sadqay' },
  { file: '14 - Hasan Raheem, Umair, Talwiinder - Wishes.mp3', artist: 'Hasan Raheem, Umair, Talwiinder', title: 'Wishes' },
  { file: '15 - Abdul Hannan, BAIG - Siyah.mp3', artist: 'Abdul Hannan, BAIG', title: 'Siyah' },
  { file: '16 - Asim Azhar, Kunaal Vermaa - Jo Tu Na Mila.mp3', artist: 'Asim Azhar, Kunaal Vermaa', title: 'Jo Tu Na Mila' },
  { file: '17 - Sushant KC - Parkha Na.mp3', artist: 'Sushant KC', title: 'Parkha Na' },
  { file: '18 - Faheem Abdullah, Rauhan Malik, Amir Ameer - Ishq - From Lost;Found.mp3', artist: 'Faheem Abdullah, Rauhan Malik, Amir Ameer', title: 'Ishq - From Lost;Found' },
]

export const playlist = tracks.map((track) => ({
  ...track,
  src: '/audio/playlist/' + encodeURIComponent(track.file),
}))
