"""Copy the mastered parts of the new score into the film: python deploy.py"""
import shutil, pathlib
HERE = pathlib.Path(__file__).parent; MUSIC = HERE.parent.parent / 'demos' / 'twelve-billion-years' / 'music'
PARTS = {'m0_signal': '0-signal', 'm1_dust': '1-out-of-dust', 'm2_violent': '2-the-violent-age', 'm3_worlds': '3-three-worlds', 'm4_living': '4-the-living-planet',
         'm5_after': '5-what-comes-after', 'm6_dust': '6-dust'}
if __name__ == '__main__':
    for src, dst in PARTS.items():
        f = HERE / 'out' / f'{src}.mp3'; shutil.copyfile(f, MUSIC / f'{dst}.mp3')
        print(f'{dst}.mp3  {f.stat().st_size:>9,} bytes', '' if f.stat().st_size < 4194304 else '  OVER 4 MB')
