#!/usr/bin/env python3
"""Vikings Cut: Look-Unterseiten erzeugen (mullet, bart, design, fade). Start: python3 build_sub.py"""
import re

MAPS = "https://www.google.com/maps/search/?api=1&amp;query=Vikings%20Cut%20Barbershop%20D%C3%BCsseldorfer%20Stra%C3%9Fe%20102%20Ratingen"
FB = "https://www.facebook.com/p/Vikings-Cut-Ratingen-100078272812254/"

PAGES = {
 'mullet': dict(t='Mullet', k='Look · Mullet', h='Business vorne.<br><em>Party hinten.</em>', img='g1', img2='g2', alt='Moderner Mullet mit lockigem Deckhaar', alt2='Grauer Irokese mit langem Vollbart',
   intro='Der Mullet ist zurück, aber nicht so wie in den Achtzigern. Heute sind die Seiten kurz ausgeblendet, oben bleibt Textur, hinten fällt die Länge locker in den Nacken. Bei Vikings Cut einer der meistgefragten Looks.',
   steps=[('Beratung', 'Wie viel Länge hinten? Wie hoch der Fade? Wir schauen auf Haarstruktur und Wirbel.'), ('Seiten', 'Clipper mit Aufsatz, Übergang sauber nach oben ausgeblendet.'), ('Oben + hinten', 'Schere und Effilieren, damit die Länge Bewegung bekommt statt Helm.'), ('Styling', 'Salzspray oder matte Paste, kurz erklärt, damit es morgen auch sitzt.')],
   care=['Alle 5–6 Wochen nachschneiden, die Seiten gern alle 3 Wochen.', 'Lockiges Haar: Leave-in statt Gel.', 'Föhnen mit den Fingern, nicht mit der Rundbürste.'],
   faq=[('Passt mir ein Mullet?', 'Fast immer, entscheidend ist die Länge hinten. Wir zeigen dir vorher, wo der Schnitt endet.'), ('Wie lang müssen die Haare sein?', 'Hinten mindestens bis zum Hemdkragen, oben ca. 6–8 cm.'), ('Geht das mit Bart?', 'Ja, mit Vollbart wirkt der Mullet am stärksten.')],
   rel=('Verwandt: Irokese', 'Für alle, denen der Mullet zu brav ist: Seiten kurz, oben hoch.')),
 'bart': dict(t='Bart & Rasur', k='Look · Bart & Rasur', h='Kein Bart wächst<br><em>von allein in Form.</em>', img='g4', img2='g6', alt='Langer gepflegter grauer Vollbart', alt2='Seitenscheitel mit Fade und dunklem Vollbart',
   intro='Ob Dreitagebart oder Wikinger-Vollbart: Länge mit Schere und Kamm, Kontur mit dem Trimmer, die Linie zum Schluss mit heißem Tuch und Klinge.',
   steps=[('Form festlegen', 'Wo sitzt die Wangenlinie, wo endet der Hals? Wir richten den Bart nach deinem Gesicht aus.'), ('Länge', 'Schere über Kamm statt Maschine, damit der Bart voll bleibt.'), ('Kontur', 'Trimmer für scharfe Linien an Wange, Lippe und Hals.'), ('Heißes Tuch + Klinge', 'Poren auf, Klinge für die saubere Kante, zum Schluss Bartöl.')],
   care=['Bartöl täglich, auf die Haut einmassieren.', 'Kontur alle 1–2 Wochen nachziehen lassen.', 'Lange Bärte: Balsam und eine Bürste mit Naturborsten.'],
   faq=[('Wie lang dauert Bart?', 'Etwa 30 Minuten, mit Haarschnitt zusammen entsprechend länger.'), ('Macht ihr Nassrasur?', 'Ja, mit Klinge und heißem Tuch.'), ('Mein Bart wächst ungleichmäßig, was tun?', 'Wir formen so, dass Lücken nicht auffallen, und sagen dir ehrlich, welche Länge am besten aussieht.')],
   rel=('Fade + Bart', 'Das ganze Paket: Seitenscheitel, Fade und ein Bart, der dazu passt.')),
 'design': dict(t='Design', k='Look · Design', h='Freihand.<br><em>Ohne Schablone.</em>', img='g5', img2=None, alt='Skin Fade mit rasiertem Muster im Nacken', alt2='',
   intro='Linien, Muster, Initialen: Mit dem Detail-Trimmer direkt in den frischen Fade rasiert. Freihand, nicht mit Schablone, deshalb ist jedes Design ein Einzelstück.',
   steps=[('Idee', 'Eine Linie, ein Blitz, ein Muster? Bring ein Foto mit oder lass dich beraten.'), ('Fade', 'Je kürzer der Fade an der Stelle, desto schärfer das Design.'), ('Vorzeichnen', 'Erste Linie dünn setzen, Symmetrie prüfen.'), ('Ausarbeiten', 'Mit dem Detail-Trimmer und, für ganz scharfe Kanten, der Klinge.')],
   care=['Ein Design hält etwa 1–2 Wochen sichtbar.', 'Zum Auffrischen reicht oft ein kurzer Termin.', 'Sonne und Salzwasser lassen die Kanten schneller verwischen.'],
   faq=[('Kann ich mein eigenes Motiv mitbringen?', 'Ja, solange es auf die Fläche passt. Feine Details brauchen mehr Fläche.'), ('Tut das weh?', 'Nein, der Trimmer arbeitet auf der Haut wie beim Fade.'), ('Geht das auch bei Kindern?', 'Ja, eine einfache Linie ist schnell gemacht.')],
   rel=None),
 'fade': dict(t='Skin Fade', k='Look · Skin Fade', h='Von der Haut<br><em>bis zur Länge.</em>', img='g3', img2=None, alt='Low Skin Fade von hinten', alt2='',
   intro='Der Skin Fade blendet von der Haut bis zur Länge aus, ohne sichtbare Kante. Das Herzstück jedes Barbershops und der Schnitt, den du oben im Film einmal komplett siehst.',
   steps=[('Höhe wählen', 'Low, Mid oder High Fade: Wo startet der Übergang?'), ('Grundlinie', 'Ganz unten auf null, sauber am Ohr und im Nacken.'), ('Ausblenden', 'Aufsatz für Aufsatz nach oben, bis keine Kante mehr zu sehen ist.'), ('Deckhaar + Kontur', 'Schere oben, Line-up an Stirn und Schläfen.')],
   care=['Alle 2–3 Wochen nachschneiden, sonst wächst der Übergang raus.', 'Matte Paste für Textur oben.', 'Nacken zwischendurch nicht selbst ausrasieren.'],
   faq=[('Was ist der Unterschied zum Taper?', 'Der Taper blendet nur an Koteletten und Nacken aus, der Fade rundherum.'), ('Wie hoch soll mein Fade sein?', 'Hängt von Kopfform und Wirbeln ab, wir beraten dich vorher.'), ('Geht Fade mit lockigem Haar?', 'Ja, gerade dann sieht der Kontrast oben stark aus.')],
   rel=None),
}

HEAD = '''<!doctype html><html lang="de"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>{t} · Vikings Cut Barbershop Ratingen</title><meta name="description" content="{t} bei Vikings Cut, Barbershop in Ratingen, Düsseldorfer Straße 102.">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Big+Shoulders+Display:wght@600;800;900&family=Inter:wght@400;500;600&display=swap" rel="stylesheet">
<link rel="stylesheet" href="assets/css/style.css?v=20261202d"><link rel="stylesheet" href="assets/css/sub.css?v=20261202d"></head><body class="subpage">
<header class="nav solid"><a class="brand" href="index.html" aria-label="Vikings Cut – Startseite"><span>VIKINGS</span><b>CUT</b></a>
<nav class="links"><a href="mullet.html">Mullet</a><a href="bart.html">Bart</a><a href="design.html">Design</a><a href="fade.html">Skin Fade</a><a href="index.html#bewertungen">Bewertungen</a><a href="index.html#kontakt">Kontakt</a></nav>
<a class="nav-cta" href="index.html#finder">Zurück zum Look-Finder</a></header>
'''

def foot():
    i = open('index.html', encoding='utf-8').read()
    f = re.search(r'<footer class="foot".*?</footer>', i, re.S).group(0)
    return f.replace('href="#top"', 'href="index.html"').replace('href="impressum.html"', 'href="impressum.html"')

def page(key, d):
    steps = ''.join(f'<li><b>{n:02d}</b><strong>{a}</strong><span>{b}</span></li>' for n, (a, b) in enumerate(d['steps'], 1))
    care = ''.join(f'<li>{c}</li>' for c in d['care'])
    faq = ''.join(f'<details><summary>{q}</summary><p>{a}</p></details>' for q, a in d['faq'])
    rel = ''
    if d['rel'] and d['img2']:
        rel = f'''<section class="srel wrap"><figure class="sfig"><img data-src="assets/img/{d['img2']}.jpg" alt="{d['alt2']}"></figure><div><p class="kicker">Auch gefragt</p><h2 class="big">{d['rel'][0]}</h2><p>{d['rel'][1]}</p></div></section>'''
    return HEAD.format(t=d['t']) + f'''<main>
<section class="shero"><div class="wrap shero-grid">
  <div><p class="kicker">{d['k']}</p><h1 class="big">{d['h']}</h1><p class="lead2">{d['intro']}</p>
  <div class="btns"><a class="btn or" href="tel:+491772959995">Anrufen</a><a class="btn line" href="{MAPS}" target="_blank" rel="noopener">Route</a></div></div>
  <figure class="sfig hero"><img data-src="assets/img/{d['img']}.jpg" alt="{d['alt']}"></figure>
</div></section>
<section class="sblk wrap"><p class="kicker">So läuft's ab</p><h2 class="big">In vier Schritten.</h2><ol class="ssteps">{steps}</ol></section>
<section class="sblk wrap two"><div><p class="kicker">Pflege</p><h2 class="big">Damit es hält.</h2><ul class="scare">{care}</ul></div>
<div><p class="kicker">Fragen</p><h2 class="big">Kurz gefragt.</h2><div class="sfaq">{faq}</div></div></section>
{rel}
<section class="sblk wrap scta"><h2 class="big">Ohne Umweg in den Stuhl.</h2><p>Mo–Sa 9–18 Uhr · Düsseldorfer Straße 102 · Ratingen</p><div class="btns"><a class="btn or" href="tel:+491772959995">0177 2959995</a><a class="btn line" href="index.html#finder">Andere Looks ansehen</a></div></section>
</main>
''' + foot() + '''
<script src="assets/js/media.js?v=20261202d"></script>
<script>(function(){var M=window.VK||{img:{},v:1};document.querySelectorAll('img[data-src]').forEach(function(im){var k=im.getAttribute('data-src').replace(/^.*\\/|\\.jpg$/g,'');var f=im.closest('figure');if(!M.img[k]){if(f)f.style.display='none';var s=im.closest('.srel');if(s)s.style.display='none';return;}im.src='assets/img/'+k+'.jpg?v='+M.v;});
var d=new Date().toLocaleString('en-US',{timeZone:'Europe/Berlin',weekday:'short'}).slice(0,3);var n=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].indexOf(d);document.querySelectorAll('.hours tr').forEach(function(tr){tr.classList.toggle('today',+tr.getAttribute('data-d')===n);});})();</script>
</body></html>
'''

for k, d in PAGES.items():
    open(f'{k}.html', 'w', encoding='utf-8').write(page(k, d))
    print(k)
