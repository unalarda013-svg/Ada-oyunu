// Müzik zamanlayıcı: [now, now+lookahead] aralığında çalınacak notaların zamanlarını verir.
export function notesDue(nextNote, now, beat, lookahead) {
  const times = [];
  // Ses kapalıyken ya da sekme gizliyken geride kalınırsa biriken notaları çalma, şimdiden devam et.
  if (nextNote < now) nextNote = now + 0.05;
  while (nextNote < now + lookahead) { times.push(nextNote); nextNote += beat; }
  return { times, next: nextNote };
}
