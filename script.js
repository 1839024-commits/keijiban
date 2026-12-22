// コメント機能
// コメントを表示する場所を取得
let commentsContainer = document.getElementById("comments");

// コメント一覧を表示する関数
async function renderAllComments() {
  // データベースのデータを取得
  let allComments = await getComments();

  // 表示されているコメントをクリア
  commentsContainer.innerHTML = "";

  // コメントをくり返し表示
  for (let i = 0; i < allComments.length; i++) {
    // ★ここを追加：今開いているページの PAGE_ID と一致するコメントだけを表示する
    // （昔の目印がないコメントは "annaka" として扱うようにしています）
    let commentPageId = allComments[i]["pageId"] || "annaka";
    if (commentPageId !== PAGE_ID) {
      continue;
    }

    // 1セットのコメントを表示するための新しいdivを作成
    let commentBox = document.createElement("div");
    // 1セットのコメント内容をHTMLとして設定
    commentBox.innerHTML = `
      <div class="comment-set">
        <div class="name-datetime-box">
          <div class="name">${allComments[i]["author"]}</div>
          <div class="datetime">${allComments[i]["createdAt"]}</div>
        </div>
        <pre class="comment-text">${allComments[i]["content"]}</pre>
        <div class="like-container">
          <div class="like-button" onclick="likeComment(${i})">
            <img src="images/heart.png" class="like-img">
            <span class="like-count">${allComments[i]["likes"]}</span>
          </div>
        </div>
      </div>
    `;
    // コメントを表示する場所に1セットのコメントを追加
    commentsContainer.prepend(commentBox);
  }
}

// コメント送信ボタンをクリックしたときに動く関数
async function submitButton() {
  // 変数commentに入力された内容をまとめて入れる
  let comment = {
    author: document.getElementById("name").value,
    content: document.getElementById("comment").value,
    createdAt: new Date().toLocaleString().slice(0, -3),
    likes: 0,
    pageId: PAGE_ID // ★ここを追加：どのスレッドのコメントか目印をつける！
  };

  // 名前欄とコメント欄が空でなければ
  if (comment.author != "" && comment.content != "") {
    // コメントをデータベースに送信・保存
    await postComment(comment);

    // 入力内容をリセット
    document.getElementById("form").reset();

    // コメント一覧を表示
    await renderAllComments(); 
  }
}

// i番目のコメントのいいねボタンがクリックされたときに動く関数
async function likeComment(i) {
  // 最新のコメント一覧を取得
  let allComments = await getComments();

  // いいね数を更新
  allComments[i]["likes"] += 1;

  // サーバーに更新後のコメント情報を送信（いいねを上書き）
  await patchComment(i, allComments[i]);

  // 再描画
  await renderAllComments();
}

// ページを開いたときにコメント一覧を表示
renderAllComments();
// 5秒おきに自動でコメント一覧を更新する（←これを足す！）
setInterval(renderAllComments, 3000);