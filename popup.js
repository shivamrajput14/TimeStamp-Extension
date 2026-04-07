// import { getActiveTabURL } from "./utils.js";

// const addNewBookmark = (bookmarksElement, bookmark) => {
//     const bookmarkTitleElement = document.createElement("div"); // ✅ uncommented
//     const newBookmarkElement = document.createElement("div");
//     const controlsElement = document.createElement("div");

//     bookmarkTitleElement.textContent = bookmark.desc;
//     bookmarkTitleElement.className = "bookmark-title";

//     controlsElement.className = "bookmark-controls";

//     newBookmarkElement.id = "bookmark-" + bookmark.time;
//     newBookmarkElement.className = "bookmark";
//     newBookmarkElement.setAttribute("timestamp", bookmark.time);

//     setBookmarkAttributes("play", onPlay, controlsElement);
//     setBookmarkAttributes("delete", onDelete, controlsElement);

//     newBookmarkElement.appendChild(bookmarkTitleElement);
//     newBookmarkElement.appendChild(controlsElement);

//     bookmarksElement.appendChild(newBookmarkElement);
// };

// const viewBookmarks = (currentBookmarks) => {
//     const bookmarksElement = document.getElementById("bookmarks");
//     bookmarksElement.innerHTML = "";

//     if (currentBookmarks.length > 0) {
//         for (let i = 0; i < currentBookmarks.length; i++) {
//             addNewBookmark(bookmarksElement, currentBookmarks[i]);
//         }
//     } else {
//         bookmarksElement.innerHTML = `<i class="row">No bookmarks to show</i>`;
//     }
// };

// const onPlay = async e => {
//     const bookmarkTime = e.target.parentNode.parentNode.getAttribute("timestamp");
//     const activeTab = await getActiveTabURL();
//     chrome.tabs.sendMessage(activeTab.id, {
//         type: "PLAY",
//         value: bookmarkTime,
//     });
// };

// const onDelete = async e => {
//     const activeTab = await getActiveTabURL();
//     const bookmarkTime = e.target.parentNode.parentNode.getAttribute("timestamp");
//     const bookmarkElement = document.getElementById("bookmark-" + bookmarkTime);

//     bookmarkElement.parentNode.removeChild(bookmarkElement); // ✅ fixed typo

//     chrome.tabs.sendMessage(activeTab.id, {
//         type: "DELETE",
//         value: bookmarkTime,
//     }, viewBookmarks);
// };

// const setBookmarkAttributes = (src, eventListener, controlParentElement) => {
//     const controlElement = document.createElement("img");

//     controlElement.src = "assets/" + src + ".png";
//     controlElement.title = src;
//     controlElement.addEventListener("click", eventListener);

//     controlParentElement.appendChild(controlElement);
// };

// document.addEventListener("DOMContentLoaded", async () => {
//     const activeTab = await getActiveTabURL();
//     const queryParameters = activeTab.url.split("?")[1];
//     const urlParameters = new URLSearchParams(queryParameters);

//     const currentVideo = urlParameters.get("v");

//     if (activeTab.url.includes("youtube.com/watch") && currentVideo) {
//         chrome.storage.sync.get([currentVideo], (data) => {
//             const currentVideoBookmarks = data[currentVideo] ? JSON.parse(data[currentVideo]) : [];
//             viewBookmarks(currentVideoBookmarks);
//         });
//     } else {
//         const container = document.getElementsByClassName("container")[0];
//         container.innerHTML = `<div class="title">This is not a YouTube video page!</div>`;
//     }
// });


import { getActiveTabURL } from "./utils.js";

let allBookmarks = [];

const updateCount = (bookmarks) => {
  const countEl = document.getElementById("bookmark-count");
  countEl.textContent = bookmarks.length + " saved";
};

const showFooter = (bookmarks) => {
  const footer = document.getElementById("footer");
  const footerText = document.getElementById("footer-text");
  footer.style.display = "flex";
  footerText.textContent = bookmarks.length === 1 ? "1 bookmark" : bookmarks.length + " bookmarks";
};

const addNewBookmark = (bookmarksElement, bookmark) => {
  const bookmarkTitleElement = document.createElement("div");
  const newBookmarkElement = document.createElement("div");
  const controlsElement = document.createElement("div");
  const timestampBadge = document.createElement("div");

  timestampBadge.textContent = formatTime(bookmark.time);
  timestampBadge.className = "timestamp-badge";

  bookmarkTitleElement.textContent = bookmark.desc;
  bookmarkTitleElement.className = "bookmark-title";

  controlsElement.className = "bookmark-controls";

  newBookmarkElement.id = "bookmark-" + bookmark.time;
  newBookmarkElement.className = "bookmark";
  newBookmarkElement.setAttribute("timestamp", bookmark.time);

  setBookmarkAttributes("play", onPlay, controlsElement);
  setBookmarkAttributes("delete", onDelete, controlsElement);

  newBookmarkElement.appendChild(timestampBadge);
  newBookmarkElement.appendChild(bookmarkTitleElement);
  newBookmarkElement.appendChild(controlsElement);

  bookmarksElement.appendChild(newBookmarkElement);
};

const formatTime = (seconds) => {
  const date = new Date(0);
  date.setSeconds(seconds);
  return date.toISOString().substr(11, 8);
};

const viewBookmarks = (currentBookmarks) => {
  allBookmarks = currentBookmarks;
  const bookmarksElement = document.getElementById("bookmarks");
  const searchWrapper = document.getElementById("search-wrapper");
  bookmarksElement.innerHTML = "";

  updateCount(currentBookmarks);

  if (currentBookmarks.length > 0) {
    searchWrapper.style.display = "block";
    showFooter(currentBookmarks);
    for (let i = 0; i < currentBookmarks.length; i++) {
      addNewBookmark(bookmarksElement, currentBookmarks[i]);
    }
  } else {
    searchWrapper.style.display = "none";
    document.getElementById("footer").style.display = "none";
    bookmarksElement.innerHTML = `
      <div class="empty-state">
        <svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
          <path d="M17 3H7c-1.1 0-2 .9-2 2v16l7-3 7 3V5c0-1.1-.9-2-2-2z"/>
        </svg>
        <div>No bookmarks yet</div>
        <div style="font-size:11px; margin-top:4px; color:#444;">Click the bookmark icon while watching a video</div>
      </div>`;
  }
};

const filterBookmarks = (query) => {
  const bookmarksElement = document.getElementById("bookmarks");
  bookmarksElement.innerHTML = "";
  const filtered = allBookmarks.filter(b =>
    b.desc.toLowerCase().includes(query.toLowerCase())
  );
  if (filtered.length > 0) {
    filtered.forEach(b => addNewBookmark(bookmarksElement, b));
  } else {
    bookmarksElement.innerHTML = `<div class="empty-state" style="padding: 20px 16px; color:#555; font-size:12px;">No results found</div>`;
  }
};

const onPlay = async (e) => {
  const bookmarkTime = e.target.parentNode.parentNode.getAttribute("timestamp");
  const activeTab = await getActiveTabURL();
  chrome.tabs.sendMessage(activeTab.id, {
    type: "PLAY",
    value: bookmarkTime,
  });
};

const onDelete = async (e) => {
  const activeTab = await getActiveTabURL();
  const bookmarkTime = e.target.parentNode.parentNode.getAttribute("timestamp");
  const bookmarkElement = document.getElementById("bookmark-" + bookmarkTime);

  bookmarkElement.parentNode.removeChild(bookmarkElement);

  chrome.tabs.sendMessage(activeTab.id, {
    type: "DELETE",
    value: bookmarkTime,
  }, viewBookmarks);
};

const setBookmarkAttributes = (src, eventListener, controlParentElement) => {
  const controlElement = document.createElement("img");
  controlElement.src = "assets/" + src + ".png";
  controlElement.title = src;
  controlElement.addEventListener("click", eventListener);
  controlParentElement.appendChild(controlElement);
};

const exportBookmarks = () => {
  const dataStr = JSON.stringify(allBookmarks, null, 2);
  const blob = new Blob([dataStr], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "yt-bookmarks.json";
  a.click();
  URL.revokeObjectURL(url);
};

document.addEventListener("DOMContentLoaded", async () => {
  const activeTab = await getActiveTabURL();
  const queryParameters = activeTab.url.split("?")[1];
  const urlParameters = new URLSearchParams(queryParameters);
  const currentVideo = urlParameters.get("v");

  if (activeTab.url.includes("youtube.com/watch") && currentVideo) {
    chrome.storage.sync.get([currentVideo], (data) => {
      const currentVideoBookmarks = data[currentVideo]
        ? JSON.parse(data[currentVideo])
        : [];
      viewBookmarks(currentVideoBookmarks);
    });

    document.getElementById("search-input").addEventListener("input", (e) => {
      filterBookmarks(e.target.value);
    });

    document.getElementById("export-btn").addEventListener("click", exportBookmarks);

  } else {
    const container = document.getElementsByClassName("container")[0];
    container.innerHTML = `
      <div style="text-align:center; padding: 32px 20px;">
        <svg style="width:40px;height:40px;fill:#2a2a2a;margin-bottom:12px;" viewBox="0 0 24 24">
          <path d="M19.615 3.184c-3.604-.246-11.631-.245-15.23 0-3.897.266-4.356 2.62-4.385 8.816.029 6.185.484 8.549 4.385 8.816 3.6.245 11.626.246 15.23 0 3.897-.266 4.356-2.62 4.385-8.816-.029-6.185-.484-8.549-4.385-8.816zm-10.615 12.816v-8l8 3.993-8 4.007z"/>
        </svg>
        <div style="font-size:13px;color:#888;">Open a YouTube video to use bookmarks</div>
      </div>`;
  }
});




