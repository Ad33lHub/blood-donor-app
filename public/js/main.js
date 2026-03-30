document.addEventListener('DOMContentLoaded', () => {
  const bloodBadges = document.querySelectorAll('.badge-blood');
  const colors = {
    'A+': { bg: '#dc3545', text: '#fff' },
    'A-': { bg: '#e83e8c', text: '#fff' },
    'B+': { bg: '#fd7e14', text: '#fff' },
    'B-': { bg: '#ffc107', text: '#212529' },
    'O+': { bg: '#28a745', text: '#fff' },
    'O-': { bg: '#20c997', text: '#fff' },
    'AB+': { bg: '#6f42c1', text: '#fff' },
    'AB-': { bg: '#6610f2', text: '#fff' }
  };

  bloodBadges.forEach(badge => {
    const bg = badge.textContent.trim();
    if(colors[bg]) {
      badge.style.backgroundColor = colors[bg].bg;
      badge.style.color = colors[bg].text;
    } else {
      badge.style.backgroundColor = '#6c757d';
    }
  });
});
