const form = document.querySelector("#seo-form");
const results = document.querySelector("#results");
const status = document.querySelector("#status");

function clean(value) {
  return value.trim().replace(/\\s+/g, " ");
}

function splitKeywords(value) {
  return [...new Set(value.split(",").map(clean).filter(Boolean))];
}

function makeDraft({ topic, audience, channel, keywords, tone }) {
  const keyphrase = keywords[0] || topic;
  const audienceLine = audience ? `Created for ${audience}.` : "Watch along and share your thoughts in the comments.";
  const channelLine = channel ? `Subscribe to ${channel} for more videos like this.` : "Subscribe for more videos like this.";
  const titleIdeas = tone === "curious"
    ? [`What Makes ${topic} So Interesting?`, `You Won't Want to Miss These: ${topic}`, `${topic}: What You Need to Know`]
    : tone === "informative"
    ? `${topic}: A Helpful Guide|${topic} Explained|Everything to Know About ${topic}`.split("|")
    : [`${topic} ✨ | Must-Watch Guide`, `Exploring ${topic}: Highlights & Tips`, `Don't Miss These ${topic} Highlights`];

  const description = `${topic}\n\nIn this video, we explore ${topic.toLowerCase()}. ${audienceLine}\n\n${channelLine}\n\nIf you enjoyed this video, like, comment and subscribe.\n\nNote: Add verified facts, locations, credits and useful links before publishing.`;

  const baseTags = [topic, ...keywords, "YouTube", "video guide", "creator tips"];
  const tags = [...new Set(baseTags.map(tag => tag.toLowerCase()).filter(Boolean))].slice(0, 15);
  const hashtags = [...new Set([keyphrase, ...keywords.slice(1, 3), "YouTubeShorts"]
    .map(tag => tag.replace(/[^\\p{L}\\p{N}]+/gu, "").trim())
    .filter(Boolean))].slice(0, 4).map(tag => `#${tag}`);

  return { titleIdeas, description, tags: tags.join(", "), hashtags: hashtags.join(" ") };
}

function setText(id, value) {
  const element = document.getElementById(id);
  if (element.tagName === "OL") {
    element.replaceChildren(...value.map(item => {
      const li = document.createElement("li");
      li.textContent = item;
      return li;
    }));
  } else {
    element.textContent = value;
  }
}

form.addEventListener("submit", event => {
  event.preventDefault();
  const data = Object.fromEntries(new FormData(form));
  data.topic = clean(data.topic);
  data.audience = clean(data.audience);
  data.channel = clean(data.channel);
  data.keywords = splitKeywords(data.keywords);
  if (!data.topic) return;
  const draft = makeDraft(data);
  setText("titles", draft.titleIdeas);
  setText("description", draft.description);
  setText("tags", draft.tags);
  setText("hashtags", draft.hashtags);
  results.hidden = false;
  status.textContent = "Draft created. Review and fact-check it before publishing.";
});

async function copyText(value) {
  try {
    await navigator.clipboard.writeText(value);
    status.textContent = "Copied to clipboard.";
  } catch {
    status.textContent = "Clipboard access was blocked. Select and copy the text manually.";
  }
}

document.querySelectorAll("[data-copy]").forEach(button => {
  button.addEventListener("click", () => {
    const id = button.dataset.copy;
    const element = document.getElementById(id);
    const value = id === "titles"
      ? [...element.querySelectorAll("li")].map(li => li.textContent).join("\n")
      : element.textContent;
    copyText(value);
  });
});

document.querySelector("#copy-all").addEventListener("click", () => {
  const titles = [...document.querySelectorAll("#titles li")].map(li => li.textContent).join("\n");
  const all = `TITLE IDEAS\n${titles}\n\nDESCRIPTION\n${document.querySelector("#description").textContent}\n\nTAGS\n${document.querySelector("#tags").textContent}\n\nHASHTAGS\n${document.querySelector("#hashtags").textContent}`;
  copyText(all);
});
