// Guide labels change with the copy. Bind the stable selectors instead.
document.addEventListener('DOMContentLoaded', () => {
  const lab = document.querySelector('#apparatus');
  if (!lab) return;
  document.querySelectorAll('.control-guide-row[data-controls]').forEach((row, i) => {
    row.id = 'control-guide-' + i;
    const name = row.querySelector('.control-name strong').textContent.trim();
    const tip = Array.from(row.querySelectorAll('div:not(.control-name) p'),
      p => p.parentElement.querySelector('small').textContent + ': ' + p.textContent.trim()
    ).join(' ');
    for (const key of row.dataset.controls.split(' ').filter(Boolean)) {
      const selector = key.startsWith('#') ? key : '[' + key + ']';
      lab.querySelectorAll(selector).forEach(control => {
        control.dataset.experimentHelp = name;
        control.title = tip;
        control.setAttribute('aria-describedby', row.id);
      });
    }
  });
});
