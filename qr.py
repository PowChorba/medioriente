"""
Generador de QR dinámico para Panadería Medio Oriente.

PASOS:
  1. Subí menu.html a internet (ver opciones abajo).
  2. Pegá la URL en la variable URL_MENU.
  3. Ejecutá: python qr.py
  4. Se genera garejur_menu_qr.png — imprimilo o usalo donde quieras.
  5. Cuando cambien los precios: editá menu.html, subí el archivo actualizado.
     El QR no cambia.

OPCIONES GRATUITAS PARA SUBIR menu.html:
  - Netlify Drop  → netlify.com/drop  (arrastrá la carpeta, obtenés una URL al instante)
  - GitHub Pages  → gratis, requiere cuenta GitHub
  - Tiiny.host    → tiiny.host  (sube el archivo, URL inmediata)
"""

import qrcode
from qrcode.image.styledpil import StyledPilImage
from qrcode.image.styles.moduledrawers import RoundedModuleDrawer
from qrcode.image.styles.colormasks import SolidFillColorMask

# ── CONFIGURÁ ESTO ──────────────────────────────────────────────────────────
URL_MENU = "https://zesty-frangipane-c600ef.netlify.app"   # <-- pegá la URL de tu menu.html subido
ARCHIVO_SALIDA = "medio_oriente_menu_qr.png"
# ────────────────────────────────────────────────────────────────────────────

def generar_qr(url: str, salida: str) -> None:
    qr = qrcode.QRCode(
        version=1,
        error_correction=qrcode.constants.ERROR_CORRECT_H,
        box_size=12,
        border=3,
    )
    qr.add_data(url)
    qr.make(fit=True)

    img = qr.make_image(
        image_factory=StyledPilImage,
        module_drawer=RoundedModuleDrawer(),
        color_mask=SolidFillColorMask(
            back_color=(248, 248, 244),   # fondo blanco/crema
            front_color=(17, 17, 17),     # módulos negro
        ),
    )
    img.save(salida)
    print(f"QR guardado en: {salida}")
    print(f"URL codificada: {url}")


if __name__ == "__main__":
    if "https://zesty-frangipane-c600ef.netlify.app/" in URL_MENU:
        print("⚠  Editá la variable URL_MENU con la dirección real antes de continuar.")
    else:
        generar_qr(URL_MENU, ARCHIVO_SALIDA)
