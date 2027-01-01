try {
  const page = document.documentElement, theme = localStorage["fruitend:theme"];
  if (theme === "light" || theme === "dark") page.style.colorScheme = theme;
  if (localStorage["fruitend:motion"] === "off") page.classList.add("still");
} catch { /* No storage */ }
