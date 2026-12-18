const T = [ [ "Missing Link in Your Marriage", 560 ], [ "Building the Next Generation", 560 ], [ "Bedroom Management in Marriage", 600 ], [ "Inside the Broken Heart", 580 ], [ "Change Management in Marriage", 580 ], [ "Holy Spirit – The Promoter of Your Marriage", 570 ], [ "God's Ultimate Blueprint for Marriage", 500 ], [ "Financial Intelligence in Marriage", 560 ], [ "Adversity Intelligence in Marriage", 650 ], [ "Anger Management in Marriage", 650 ], [ "Conflict Management in Marriage", 590 ], [ "Emotional Intelligence in Marriage", 660 ], [ "Divine Responsibilities in Marriage", 600 ], [ "Basic Principles for Marriage", 650 ], [ "Communication in Marriage", 650 ] ];

const HAVE = [ 1, 2, 3, 4, 5, 7, 8, 9, 10, 11, 12, 13, 14, 15 ];

CMTD.books = T.map(([title, price], i) => ({
  id: i + 1,
  sort: i + 1,
  title,
  price,
  author: "Sir BM Tshabalala",
  format: "",
  description: "",
  cover: HAVE.includes(i + 1) ? `images/books/book-${String(i + 1).padStart(2, "0")}.jpg` : ""
}));

CMTD.profile = {
  name: "Sir BM Tshabalala",
  role: "Founder & Family Mentor",
  tags: "Author, Spiritual Therapist, Family Mentor, Founder of CMTD",
  biography: "{name} founded Christian Marriage Therapy & Development with a vision to strengthen marriages, nurture families and encourage purposeful personal growth through professional, faith-centred support.\n\nHis work brings together authorship, spiritual therapy, relationship education and family mentorship.",
  background: "",
  philosophy: "",
  values: "",
  leadership: "",
  publications: ""
};

CMTD.settings = {
  heroHeading: "",
  heroSub: "",
  heroText: ""
};

CMTD.resources = [];

CMTD.services = [ [ "Christian Marriage Therapy", "Faith-centred conversations that help couples rebuild understanding, trust and unity.", "" ], [ "Marriage Development", "Ongoing growth for couples who want a stronger, deeper and more fulfilling marriage.", "" ], [ "Marriage Preparation", "Preparing engaged couples to begin their marriage with a strong foundation.", "wedding" ], [ "Relationship Guidance", "Guidance for building healthy, respectful and lasting relationships.", "" ], [ "Conflict Management", "Practical ways to handle disagreements without damaging the relationship.", "conflict" ], [ "Anger Management", "Understanding anger and learning to respond in healthy, constructive ways.", "" ], [ "Emotional Intelligence Development", "Growing in self-awareness and understanding of your spouse and family.", "" ], [ "Financial Intelligence in Marriage", "Building shared wisdom and unity around money and responsibility.", "" ], [ "Family Development", "Building united, healthy families and raising the next generation well.", "family-hug" ], [ "Leadership and Personal Development", "Growth in character, leadership and purpose for individuals.", "" ] ];