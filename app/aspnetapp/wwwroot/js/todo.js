const api = '/api/todos';

async function fetchTodos(){
  try {
    const res = await fetch(api);
    if (!res.ok) {
      console.error('API Error:', res.status, res.statusText);
      return;
    }
    const data = await res.json();
    const list = document.getElementById('list');
    list.innerHTML = '';
    
    if (!Array.isArray(data)) {
      console.error('Expected array, got:', data);
      return;
    }
    
    data.forEach(t => {
      const li = document.createElement('li');
      const chk = document.createElement('input');
      chk.type = 'checkbox';
      chk.checked = t.isDone;
      chk.style.marginRight = '10px';
      
      chk.onchange = async () => {
        try {
          const res = await fetch(`${api}/${t.id}`, {
            method: 'PUT',
            headers: {'Content-Type':'application/json'},
            body: JSON.stringify({...t, isDone: chk.checked})
          });
          if (res.ok) fetchTodos();
        } catch (err) {
          console.error('Update error:', err);
        }
      };
      
      li.appendChild(chk);
      const span = document.createElement('span');
      span.textContent = t.title;
      span.style.marginRight = '20px';
      if (t.isDone) span.style.textDecoration = 'line-through';
      li.appendChild(span);
      
      const del = document.createElement('button');
      del.textContent = 'Delete';
      del.onclick = async () => {
        try {
          const res = await fetch(`${api}/${t.id}`, {method:'DELETE'});
          if (res.ok) fetchTodos();
        } catch (err) {
          console.error('Delete error:', err);
        }
      };
      li.appendChild(del);
      list.appendChild(li);
    });
  } catch (err) {
    console.error('Fetch error:', err);
  }
}

document.getElementById('add').onclick = async () => {
  const input = document.getElementById('newTodo');
  const title = input.value.trim();
  if (!title) {
    alert('Please enter a todo');
    return;
  }
  
  try {
    const res = await fetch(api, {
      method: 'POST',
      headers: {'Content-Type':'application/json'},
      body: JSON.stringify({title, isDone:false})
    });
    
    if (res.ok) {
      input.value = '';
      fetchTodos();
    } else {
      console.error('Add error:', res.status, res.statusText);
      alert('Failed to add todo');
    }
  } catch (err) {
    console.error('Add error:', err);
    alert('Error: ' + err.message);
  }
};

// Load todos on page load
fetchTodos();
