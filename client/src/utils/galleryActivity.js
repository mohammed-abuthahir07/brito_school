const emptyMonths = () =>
  Array.from({ length: 12 }, () => ({ uploads: 0, updates: 0, deletes: 0 }));

export const recordGalleryActivity = () => {};

export const clearGalleryActivity = () => {};

const parseDate = (value) => {
  if (!value) return null;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
};

export const activityYears = (items = []) => {
  const years = new Set([new Date().getFullYear()]);
  items.forEach((item) => {
    const created = parseDate(item.created_at);
    const updated = parseDate(item.updated_at);
    if (created) years.add(created.getFullYear());
    if (updated) years.add(updated.getFullYear());
  });
  return [...years].sort((a, b) => b - a);
};

export const monthlyGalleryActivity = (items = [], year) => {
  const live = emptyMonths();

  items.forEach((item) => {
    const created = parseDate(item.created_at);
    const updated = parseDate(item.updated_at);
    if (created && created.getFullYear() === year) {
      live[created.getMonth()].uploads += 1;
    }
    if (updated && updated.getFullYear() === year) {
      const createdTime = created ? created.getTime() : 0;
      if (Math.abs(updated.getTime() - createdTime) > 60 * 1000) {
        live[updated.getMonth()].updates += 1;
      }
    }
  });

  return live;
};
