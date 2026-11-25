/* Sample page for the Jharokha design. Names, venue and numbers are made up. */
window.INVITE = Object.assign({}, window.SAMPLE, {
  theme: "jharokha",
  couple: { bride: "Meher", groom: "Karan", hashtag: "#KaranMeherForever" },
  date: "2027-01-23T10:00:00+05:30",
  dateLabel: "Saturday, 23 January 2027",
  city: "Amritsar, Punjab",
  invocation: { line: "☬ With the blessings of Waheguru Ji", mantra: "" },
  blessings: "",
  hosts: "", invitation: "", groomParents: "",
  hostSides: [
    { names: "Sardar Harjit Singh Gill & Sardarni Manpreet Kaur", line: "invite you to celebrate the wedding of their son" },
    { names: "Shri Anil Bhatia & Smt. Ritu Bhatia", line: "invite you to celebrate the wedding of their daughter" }
  ],
  tagline: "Two hearts · Two families · One forever",
  message: "We would love for you to be with us as two families become one.",
  events: [
    { name: "Jaago", hi: "जागो", day: "22", dow: "Fri", date: "Friday, 22 January", time: "7:00 pm", place: "Haveli courtyard", note: "An evening of boliyan, dhol and dancing.", dress: { men: "Kurta pajama", women: "Indian ethnic" } },
    { name: "Anand Karaj", hi: "आनंद कारज", day: "23", dow: "Sat", date: "Saturday, 23 January", time: "10:00 am", place: "Gurdwara Sahib, Ranjit Avenue", note: "Please cover your head. Langar follows.", dress: { men: "Kurta pajama or Indo-western", women: "Indian ethnic suit" } },
    { name: "Cocktail Party", hi: "कॉकटेल पार्टी", day: "23", dow: "Sat", date: "Saturday, 23 January", time: "8:00 pm", place: "The Garden Terrace", note: "Music, drinks and dinner.", dress: { men: "Indo-western", women: "Indo-western" } }
  ],
  story: { title: "How it began", text: "Karan and Meher met in their first week of college in Chandigarh, and have been arguing about cricket ever since.", photos: ["samples/balcony.webp", "samples/couple.webp", "samples/terrace.webp"] },
  venue: { name: "The Garden Terrace", address: "Ranjit Avenue, Amritsar, Punjab 143001", mapUrl: "https://maps.google.com/?q=Ranjit+Avenue+Amritsar", notes: "The Anand Karaj is at the gurdwara; the other functions are at The Garden Terrace.",
    facilities: ["Accommodation available", "Valet parking available", "Food and drinks all day"] },
  rsvp: { by: "10 January 2027", whatsapp: "919773703982", formUrl: "" },
  families: "The Gill & Bhatia families",
  contacts: [{ name: "Harjit Singh Gill", phone: "+91 98765 43210" }, { name: "Anil Bhatia", phone: "+91 98765 01234" }],
  music: { src: "music/bhangra.mp3", credit: "\"Punjabi Bhangra Energy Short Burst\" by Alex Morgan, CC BY 4.0" }
});
