/* ==========================================================================
   THE GAMES. The order here is the order on the site.

   name      Game name.
   button    Text on the button.
   buttonPt  The same, on the Portuguese page.
   steam     Link the button opens.
   trailer   Link for "Watch trailer".
   logo      Game logo (transparent WebP or PNG, trimmed to its edges).
   art       Key art without the logo. Shown before the video starts, or
             when it can't play.
   artSmall  Smaller copy, for the thumbnails and the games list.
   video     Short silent loop (MP4, a few MB).
   focus     The part of the art to keep in view when it is cropped:
             "25% 50%" = left-middle, "50% 50%" = centre.

   MOVING ONE GAME'S LOGO OR BUTTONS
   Write only what you want to change in "desktop" and/or "phone";
   anything left out uses the general value in css/settings.css. Example:

     desktop: { logoX: "60%", logoY: "10%", logoWidth: "30%",
                buttonX: "60%", buttonY: "75%" },
     phone:   { logoWidth: "80%" },

   x is measured from the left edge, y from the top edge.
   ========================================================================== */

window.GAMES = [
  {
    name: "Untarctica",
    button: "DEMO OUT NOW!",
    buttonPt: "JOGUE A DEMO!",
    steam: "https://store.steampowered.com/app/4163950/Untarctica/",
    trailer: "https://www.youtube.com/watch?v=lyF83unql70",
    logo: "assets/games/untarctica-logo.webp",
    art: "assets/games/untarctica-art.webp",
    artSmall: "assets/games/untarctica-art-small.webp",
    video: "assets/video/untarctica.mp4",
    focus: "24% 50%",
    desktop: { logoX: "54%", buttonX: "54%" },
    phone: {},
  },
  {
    name: "Everlume",
    button: "WISHLIST NOW!",
    buttonPt: "LISTA DE DESEJOS",
    steam: "https://store.steampowered.com/app/5191100/Everlume/",
    trailer: "https://www.youtube.com/watch?v=Lo0byxcdPDo",
    logo: "assets/games/everlume-logo.webp",
    art: "assets/games/everlume-art.webp",
    artSmall: "assets/games/everlume-art-small.webp",
    video: "assets/video/everlume.mp4",
    focus: "30% 50%",
    desktop: { logoX: "54%", buttonX: "54%" },
    phone: {},
  },
  {
    name: "Horsestown",
    button: "WISHLIST NOW!",
    buttonPt: "LISTA DE DESEJOS",
    steam: "https://store.steampowered.com/app/3688510/Ruling_Horsestown/",
    trailer: "https://www.youtube.com/watch?v=Epb372EHNvo",
    logo: "assets/games/horsestown-logo.webp",
    art: "assets/games/horsestown-art.webp",
    artSmall: "assets/games/horsestown-art-small.webp",
    video: "assets/video/horsestown.mp4",
    focus: "22% 50%",
    desktop: { logoX: "54%", buttonX: "54%" },
    phone: {},
  },
  {
    name: "Honk Havoc",
    button: "WISHLIST NOW!",
    buttonPt: "LISTA DE DESEJOS",
    steam: "https://store.steampowered.com/app/3367640/Honk_Havoc/",
    trailer: "https://www.youtube.com/watch?v=gq12vQ4UlmI",
    logo: "assets/games/honk-havoc-logo.webp",
    art: "assets/games/honk-havoc-art.webp",
    artSmall: "assets/games/honk-havoc-art-small.webp",
    video: "assets/video/honk-havoc.mp4",
    focus: "70% 50%",
    desktop: { logoWidth: "28%" },
    phone: {},
  },
  {
    name: "Rod Hand",
    button: "WISHLIST NOW!",
    buttonPt: "LISTA DE DESEJOS",
    steam: "https://store.steampowered.com/app/5774480/Rod_Hand/",
    trailer: "https://www.youtube.com/watch?v=Z-BLJCkwdq8",
    logo: "assets/games/rod-hand-logo.webp",
    art: "assets/games/rod-hand-art.webp",
    artSmall: "assets/games/rod-hand-art-small.webp",
    video: "assets/video/rod-hand.mp4",
    focus: "50% 50%",
    desktop: {},
    phone: {},
  },
  {
    name: "Malleus",
    button: "WISHLIST NOW!",
    buttonPt: "LISTA DE DESEJOS",
    steam: "https://store.steampowered.com/app/5221730/Malleus/",
    trailer: "https://www.youtube.com/watch?v=qk9MgiTbhNI",
    logo: "assets/games/malleus-logo.webp",
    art: "assets/games/malleus-art.webp",
    artSmall: "assets/games/malleus-art-small.webp",
    video: "assets/video/malleus.mp4",
    focus: "76% 50%",
    desktop: {},
    phone: {},
  },
];
