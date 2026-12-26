export const wrapDefaults = {
  relationship: "Partner",
  lovePercentage: "2000",
  mostUsedPhrase: "I miss you",
  supportingPhrase: "Even 5 minutes after saying goodbye.",
  memoryCaption: "Just us, by the sea.",
  newYearMessage: "I want another year of your sleepy hellos, melting ice cream and long walks home.\n\nHappy 2027, my love! ♡",
};

export const Templates = [
  {
    id: "year-wrap",
    category: ["couples"],
    title: "Year Wrap",
    description: "Relive your favourite moments of 2026 in a snowy, seven-part New Year love story.",
    price: 69,
    st_price: 129,
    isFree: false,
    previewImg: "/landing/gifts/year-wrap.png",
    fields: [
      { name: "receiverName", type: "text", placeholder: "Your favourite person", maxLength: 22 },
      { name: "relationship", type: "text", placeholder: "e.g. partner, wife, husband, best friend", maxLength: 24 },
      { name: "lovePhoto", type: "image", placeholder: "" },
      { name: "lovePercentage", type: "digits", placeholder: "1–9999", defaultValue: wrapDefaults.lovePercentage, maxLength: 4 },
      { name: "portraitPhoto", type: "image", placeholder: "" },
      { name: "mostUsedPhrase", type: "text", placeholder: "Your go-to phrase", defaultValue: wrapDefaults.mostUsedPhrase, maxLength: 24 },
      { name: "supportingPhrase", type: "text", placeholder: "Why you say it", defaultValue: wrapDefaults.supportingPhrase, maxLength: 64 },
      { name: "memoryPhoto", type: "image", placeholder: "" },
      { name: "memoryCaption", type: "text", placeholder: "A little caption", defaultValue: wrapDefaults.memoryCaption, maxLength: 38 },
      { name: "newYearMessage", type: "textarea", placeholder: "Your letter", defaultValue: wrapDefaults.newYearMessage, maxLength: 200 },
      { name: "senderName", type: "text", placeholder: "Your name", maxLength: 22 },
    ],
  },
  {
    id: "christmas-together",
    category: ["couples", "christmas"],
    title: "A Christmas Together",
    description: "A cozy, interactive Christmas message with cute surprises in the snow.",
    price: 129,
    st_price: 198,
    isFree: false,
    previewImg: "/christmas-together/cover.png",
    fields: [],
  },
  {
    id: "five-reasons",
    category: ["couples"],
    title: "5 Reasons Why I Love You",
    description:
      "A heartfelt and simple way to share the five biggest reasons you love them.",
    price: 49,
    st_price: 109,
    isFree: false,
    previewImg: "https://ik.imagekit.io/3znfse3pj/previewImg/5_resons_updated",
    fields: [
      {
        name: "receiver_name",
        type: "text",
        placeholder: "example: Karan",
      },

      {
        name: "reason_1_title",
        type: "text",
        placeholder: "example: Your Smile",
      },
      {
        name: "reason_1_desc",
        type: "textarea",
        placeholder:
          "example: I love your smile because it makes everything feel okay.",
      },

      {
        name: "reason_2_title",
        type: "text",
        placeholder: "example: The Way You Care",
      },
      {
        name: "reason_2_desc",
        type: "textarea",
        placeholder:
          "example: I love how deeply you care about the people around you.",
      },

      {
        name: "reason_3_title",
        type: "text",
        placeholder: "example: Our Conversations",
      },
      {
        name: "reason_3_desc",
        type: "textarea",
        placeholder:
          "example: I love talking to you whether we are serious or laughing.",
      },

      {
        name: "reason_4_title",
        type: "text",
        placeholder: "example: Your Kindness",
      },
      {
        name: "reason_4_desc",
        type: "textarea",
        placeholder:
          "example: The way you treat people inspires me.",
      },

      {
        name: "reason_5_title",
        type: "text",
        placeholder: "example: Being You",
      },
      {
        name: "reason_5_desc",
        type: "textarea",
        placeholder:
          "example: Because nobody else could ever be you.",
      },

      {
        name: "ending_message",
        type: "textarea",
        placeholder:
          "example: These are only 5 reasons, but the truth is that I could spend forever writing more.",
      },

      {
        name: "sender_name",
        type: "text",
        placeholder: "example: Ananya",
      },
    ],
  },
  {
    id: "apology-for-bf-gf",
    category: ["couples"],
    title: "Apology For BF/GF",
    description:
      "A sweet and sincere apology note with a personal touch to make things right.",
    price: 79,
    st_price: 149,
    isFree: false,
    previewImg: "https://ik.imagekit.io/3znfse3pj/previewImg/ApologyForBFGF.png?updatedAt=1770318113974",
    fields: [
      { name: "from_name", type: "text", placeholder: "example: Raj❤️" },
      {
        name: "left_text_1",
        type: "text",
        placeholder: "example: Im soo done with you 😠",
      },
      {
        name: "right_text_1",
        type: "text",
        placeholder: "example: im sorry babe i messed up😔",
      },
      {
        name: "right_text_2",
        type: "text",
        placeholder: "example: But i made smth for you",
      },
      {
        name: "sorry_message",
        type: "textarea",
        placeholder:
          "example: I’m really sorry, okay? I messed up and I know I hurt you. That was not cool of me at all...",
      },
      {
        name: "final_message",
        type: "text",
        placeholder: "example: Forgive me baby ily ❤️",
      },
    ],
  },
   {
    id: "memory-timeline",
    category: ["couples", "friends"],
    title: "Memory Timeline",
    description:
      "Relive your special moments together in a beautiful, scrollable timeline.",
    price: 69,
    st_price: 119,
    isFree: false,
    previewImg: "https://ik.imagekit.io/3znfse3pj/previewImg/memoTime.png?updatedAt=1770318113968",
    fields: [
      { name: "title_1", type: "text", placeholder: "example: Our first Date 🥺" },

      { name: "photo_1", type: "image" },
      { name: "photo_2", type: "image" },

      { name: "title_2", type: "text", placeholder: "example: day out at mall 💗" },

      { name: "photo_3", type: "image" },
      { name: "photo_4", type: "image" },
      { name: "photo_5", type: "image" },

      { name: "end_message", type: "textarea", placeholder: "example: Looking back through these photos, I’m reminded that even the..." },
    ],
  },
  {
    id: "flower-surprise",
    category: ["couples", "general"],
    title: "Flower Surprise",
    description:
      "A cute X & O (Tic-Tac-Toe) template with a sweet surprise at the end",
    price: 69,
    st_price: 99,
    isFree: false,
    previewImg: "https://ik.imagekit.io/3znfse3pj/previewImg/flowerSurp.png?updatedAt=1770318113959",
    fields: [
      {
        name: "start_message",
        type: "text",
        placeholder: "example: Open when u miss me !",
      },
      {
        name: "end_message",
        type: "textarea",
        placeholder:
          "example: Because you make every day as bright as a blooming flower.I miss you...",
      },
    ],
  },
  {
    id: "couples-day",
    category: ["couples"],
    title: "Happy Couples Day",
    description:
      "A beautiful and heartfelt way to celebrate Couples Day with your special someone.",
    price: 79,
    st_price: 139,
    isFree: false,
    previewImg: "https://ik.imagekit.io/3znfse3pj/previewImg/Screenshot%20from%202026-08-16%2017-36-39.png",
    fields: [
      {
        name: "your_message",
        type: "textarea",
        placeholder:
          "example: In your eyes, I have found a home where my soul finally feels at rest...",
      },
    ],
  },
  {
    id: "girlfriend-day",
    category: ["couples"],
    title: "Happy Girlfriend Day",
    description:
      "A sweet and heartfelt gift to celebrate your girlfriend and share a special message.",
    price: 79,
    st_price: 139,
    isFree: false,
    previewImg: "https://ik.imagekit.io/3znfse3pj/previewImg/girlfriend_day",
    fields: [
      {
        name: "name",
        type: "text",
        placeholder: "example: Ananya",
      },
      {
        name: "letter_text",
        type: "textarea",
        placeholder:
          "example: You make every day brighter, and I’m so grateful for your love and smile.",
      },
    ],
  },
  {
    id: "appreciation-for-friend",
    category: ["friends"],
    title: "Appreciation for a Friend",
    description:
      "A heartfelt appreciation page with memories, photos, and a meaningful message for your best friend.",
    price: 59,
    st_price: 99,
    isFree: false,
    previewImg: "https://ik.imagekit.io/3znfse3pj/previewImg/appreciationFriend.png?updatedAt=1770318113957",
    fields: [
      { name: "photo_text_1", type: "text", placeholder: "example: day at college" },
      { name: "photo_1", type: "image" },

      { name: "photo_text_2", type: "text", placeholder: "example: our cafe hops" },
      { name: "photo_2", type: "image" },

      { name: "photo_text_3", type: "text", placeholder: "example: Random hangout" },
      { name: "photo_3", type: "image" },

      { name: "end_message", type: "textarea", placeholder: "example: I  was just thinking about how much I appreciate having you in..." },
    ],
  },
  {
    id: "birthday",
    category: ["general"],
    title: "Birthday Page",
    description:
      "Blow out the candles, open a jar of wishes and revisit favorite photos.",
    price: 69,
    st_price: 119,
    isFree: false,
    previewImg: "https://ik.imagekit.io/3znfse3pj/previewImg/birthday.png?updatedAt=1770318114009",
    fields: [
      {
        name: "name",
        type: "text",
        placeholder: "example: Shruti",
      },
      {
        name: "birthday_message",
        type: "textarea",
        placeholder:
          "example: Be happy! Today is the day you were brought into this world to be a blessing and inspiration...",
      },
      {
        name: "memory_image_1",
        type: "image",
        placeholder: "Upload first memory image",
      },
      {
        name: "memory_image_2",
        type: "image",
        placeholder: "Upload second memory image",
      },
      {
        name: "memory_image_3",
        type: "image",
        placeholder: "Upload third memory image",
      },
      {
        name: "wish_1",
        type: "text",
        placeholder: "example: You make every day brighter 💖",
      },
      {
        name: "wish_2",
        type: "text",
        placeholder: "example: May all your dreams come true 🌟",
      },
      {
        name: "wish_3",
        type: "text",
        placeholder: "example: Never stop smiling 😊",
      },
      {
        name: "wish_4",
        type: "text",
        placeholder: "example: You are truly special 🎀",
      },
    ],
  },
  {
    id: "apology-for-gf",
    category: ["couples"],
    title: "Apology For GF/BF 2.0",
    description:
      "Say sorry with a personal note, a bouquet and a little surprise.",
    price: 79,
    st_price: 149,
    isFree: false,
    previewImg: "https://ik.imagekit.io/3znfse3pj/previewImg/ApologyForGf.png?updatedAt=1770318113956",
    fields: [
      { name: "from_name", type: "text", placeholder: "example: Raj" },
      {
        name: "sorry_message",
        type: "textarea",
        placeholder:
          "example: I’m really sorry, okay? I messed up and I know I hurt you. That was not cool of me at all...",
      },
      {
        name: "end_message",
        type: "text",
        placeholder: "example: Got this Bouquet and a Cat for you baby❤️...",
      },
    ],
  },
  {
    id: "gratitude-page",
    category: ["couples", "friends"],
    title: "Gratitude Page",
    description:
      "Share favorite photos, personal promises and a heartfelt thank-you.",
    price: 29,
    st_price: 59,
    isFree: false,
    previewImg: "https://ik.imagekit.io/3znfse3pj/previewImg/gratitude.png",
    fields: [
      { name: "receiverName", type: "text", placeholder: "example: My Cutie" },
      { name: "openingLine", type: "textarea", placeholder: "example: Every moment with you feels like a dream..." },

      // LOVE REASONS
      // { name: "reason_1", type: "text", placeholder: "example: Your smile brightens my darkest days" },
      // { name: "reason_2", type: "text", placeholder: "example: You understand me like no one else" },
      // { name: "reason_3", type: "text", placeholder: "example: Your kindness inspires me to be better" },
      // { name: "reason_4", type: "text", placeholder: "example: I love how we can be silly together" },


      // MEMORIES (2)
      { name: "image_1", type: "image" },
      { name: "title_1", type: "text", placeholder: "example: Our First Date" },
      { name: "description_1", type: "text", placeholder: "example: The day we met at the park..." },

      { name: "image_2", type: "image" },
      { name: "title_2", type: "text", placeholder: "example: Beach Getaway" },
      { name: "description_2", type: "text", placeholder: "example: That weekend we spent by the ocean..." },
      // LONG MESSAGE
      { name: "longMessage", type: "textarea", placeholder: "Write your heartfelt message..." },

      // GALLERY (3)
      { name: "galleryImage_1", type: "image" },
      { name: "galleryImage_2", type: "image" },
      { name: "galleryImage_3", type: "image" },


      // PROMISES
      { name: "promise_1", type: "text", placeholder: "example: I promise to always support your dreams" },
      { name: "promise_2", type: "text", placeholder: "example: I promise to be there through thick and thin" },
      { name: "promise_3", type: "text", placeholder: "example: I promise to make you laugh every day" },

      // ENDING
      { name: "endingLine", type: "text", placeholder: "example: Thank you for being you, and for loving me." },
      { name: "senderName", type: "text", placeholder: "example: Hubby" },
    ],
  },

  {
    id: "envolope-letter",
    category: ["general"],
    title: "Vintage Letter",
    description:
      "Send a personal letter tucked inside a vintage envelope.",
    price: 49,
    st_price: 99,
    isFree: false,
    previewImg: "https://ik.imagekit.io/3znfse3pj/previewImg/envLetter.png?updatedAt=1770318114046",
    fields: [
      { name: "person_name", type: "text", placeholder: "example: Happy Birthday Raj" },
      {
        name: "paragraph_1",
        type: "textarea",
        placeholder: `example: Today feels special, not just because it marks another... `,
      },
      {
        name: "paragraph_2",
        type: "textarea",
        placeholder: `example: May this year bring you memories worth keeping, dreams that feel closer than ever... `,
      },
      { name: "signature", type: "text", placeholder: "example: Your Riya" },
    ],
  },



  {
    id: "valentine_1",
    category: ["couples"],
    title: "Valentine's Gift",
    description:
      "Invite your valentine to choose a gift and uncover your message.",
    price: 69,
    st_price: 149,
    isFree: false,
    previewImg: "https://ik.imagekit.io/3znfse3pj/previewImg/valentine_1.png?updatedAt=1770318113983",
    fields: [

      {
        name: "your_message",
        type: "textarea",
        placeholder:
          "In your eyes, I have found a home where my soul finally feels at rest. Every moment spent with you is a ...",
      },

    ],
  },


];
