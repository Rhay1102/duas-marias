let dados = JSON.parse(localStorage.getItem("caixa")) || [];
let grafico;

function salvar() {
  localStorage.setItem("caixa", JSON.stringify(dados));
}

function adicionar() {
  const usuario = document.getElementById("usuario").value;
  const descricao = document.getElementById("descricao").value;
  const valor = parseFloat(document.getElementById("valor").value);
  const tipo = document.getElementById("tipo").value;
  const data = document.getElementById("data").value;
  const file = document.getElementById("comprovante").files[0];

  if (!usuario || !descricao || !valor || !data) {
    alert("Preencha tudo");
    return;
  }

  if (file) {
    comprimirImagem(file, 300).then(imgReduzida => {
      dados.push({
        usuario,
        descricao,
        valor,
        tipo,
        data,
        comprovante: imgReduzida
      });

      salvar();
      atualizarTela();
    });
  } else {
    dados.push({
      usuario,
      descricao,
      valor,
      tipo,
      data,
      comprovante: null
    });

    salvar();
    atualizarTela();
  }
}

// 🔥 FUNÇÃO QUE REDUZ A IMAGEM
function comprimirImagem(file, tamanhoMax) {
  return new Promise((resolve) => {
    const reader = new FileReader();

    reader.onload = function(event) {
      const img = new Image();

      img.onload = function() {
        const canvas = document.createElement("canvas");
        const ctx = canvas.getContext("2d");

        let largura = img.width;
        let altura = img.height;

        if (largura > tamanhoMax) {
          altura *= tamanhoMax / largura;
          largura = tamanhoMax;
        }

        canvas.width = largura;
        canvas.height = altura;

        ctx.drawImage(img, 0, 0, largura, altura);

        resolve(canvas.toDataURL("image/jpeg", 0.5)); // compressão 🔥
      };

      img.src = event.target.result;
    };

    reader.readAsDataURL(file);
  });
}

function atualizarTela() {
  const lista = document.getElementById("lista");
  const galeria = document.getElementById("galeria");
  const totalDiaEl = document.getElementById("totalDia");

  lista.innerHTML = "";
  galeria.innerHTML = "";

  let totalDia = 0;
  let entradas = 0;
  let saidas = 0;

  dados.forEach((mov, index) => {
    const li = document.createElement("li");

    li.innerHTML = `
      ${mov.usuario} - ${mov.descricao} - R$ ${mov.valor} (${mov.data})
      <button onclick="remover(${index})">Excluir</button>
    `;

    if (mov.comprovante) {
      const img = document.createElement("img");
      img.src = mov.comprovante;
      img.onclick = () => abrirModal(img.src);
      galeria.appendChild(img);
    }

    if (mov.tipo === "entrada") {
      totalDia += mov.valor;
      entradas += mov.valor;
    } else {
      totalDia -= mov.valor;
      saidas += mov.valor;
    }

    lista.appendChild(li);
  });

  totalDiaEl.innerText = totalDia.toFixed(2);

  atualizarGrafico(entradas, saidas);
}

function remover(index) {
  dados.splice(index, 1);
  salvar();
  atualizarTela();
}

function abrirModal(src) {
  document.getElementById("modal").style.display = "flex";
  document.getElementById("imgModal").src = src;
}

function fecharModal() {
  document.getElementById("modal").style.display = "none";
}

function atualizarGrafico(entradas, saidas) {
  const ctx = document.getElementById("grafico").getContext("2d");

  if (!ctx) return;

  if (grafico) grafico.destroy();

  grafico = new Chart(ctx, {
    type: "doughnut",
    data: {
      labels: ["Entradas", "Saídas"],
      datasets: [{
        data: [entradas, saidas]
      }]
    }
  });
}

// iniciar
atualizarTela();