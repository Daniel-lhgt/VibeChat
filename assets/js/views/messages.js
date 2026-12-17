/* VibeChat — messaging: conversation list + private/group chat view.
   Typing indicators, read receipts, replies, reactions, voice-message UI and
   auto-replies are all locally simulated demo behavior. */
(function () {
  'use strict';

  const VC = window.VC;
  const views = (VC.views = VC.views || {});
  const data = () => VC.data;

  const AUTO_REPLIES = [
    'Haha totally 😄', 'Good point!', 'Let\u2019s vibe on that later.', 'Sounds like a plan 👌',
    'I was just thinking the same!', 'Send it over when you can 🙌', 'That\u2019s amazing news 🎉', 'Ok ok, you win this one 😅'
  ];

  const draftKey = (convId) => 'vc_draft:chat:' + convId;

  /* ---------- Conversation list ---------- */

  views.chats = function (root) {
    const wrap = VC.el('<div></div>');
    const search = VC.el(
      '<div class="header-search" style="width:100%;max-width:none;margin-bottom:14px;">' +
        '<input type="search" id="chatSearch" placeholder="Search conversations…" aria-label="Search conversations">' +
        '<button class="icon-btn" tabindex="-1">' + VC.icon('search') + '</button>' +
      '</div>'
    );
    const list = VC.el('<div id="chatList" aria-live="polite"></div>');
    wrap.appendChild(search);
    wrap.appendChild(list);
    root.appendChild(wrap);

    function render(filter) {
      const q = (filter || '').toLowerCase().trim();
      const convs = data().conversations.list().filter((c) => c.name.toLowerCase().includes(q));

      if (!convs.length) {
        list.innerHTML =
          '<div class="card empty-state">' +
            '<div class="empty-icon">' + VC.icon('message-circle') + '</div>' +
            '<h4>' + (q ? 'No conversations found' : 'No conversations yet') + '</h4>' +
            '<p>' + (q ? 'Try a different name.' : 'Open a friend\u2019s profile or join a community to start chatting.') + '</p>' +
            '<button class="btn btn-primary" data-goto-groups>' + VC.icon('users') + 'Find communities</button>' +
          '</div>';
        if (window.feather) feather.replace();
        return;
      }

      list.innerHTML = convs.map((c) =>
        '<button class="chat-row' + (c.unread > 0 ? ' unread' : '') + '" data-conv="' + VC.esc(c.convId) + '">' +
          VC.avatar(c, '', true) +
          '<div class="chat-main">' +
            '<p class="chat-name">' + VC.esc(c.name) + '</p>' +
            '<p class="chat-preview">' + VC.esc(c.lastText) + '</p>' +
          '</div>' +
          '<div class="chat-side">' +
            '<span class="chat-time">' + VC.timeAgo(c.lastTs) + '</span>' +
            (c.unread > 0 ? '<span class="badge">' + c.unread + '</span>' : '') +
          '</div>' +
        '</button>'
      ).join('');
      if (window.feather) feather.replace();
    }

    search.querySelector('#chatSearch').addEventListener('input', (e) => render(e.target.value));
    list.addEventListener('click', (e) => {
      if (e.target.closest('[data-goto-groups]')) { VC.router.go('#/groups'); return; }
      const row = e.target.closest('[data-conv]');
      if (row) VC.router.go('#/chat/' + row.getAttribute('data-conv'));
    });

    render('');
  };

  /* ---------- Conversation view ---------- */

  function convHeader(conv) {
    if (conv.kind === 'group') {
      const g = data().groups.byId(conv.id);
      return { name: g.name, status: (g.members || []).length + ' members', image: g.image, menu: true };
    }
    const u = data().users.byId(conv.id);
    return { name: u.name, status: 'Active now', image: u.image, menu: true };
  }

  views.chat = function (root, params) {
    const convId = params[0];
    const kind = convId[0] === 'g' ? 'group' : 'private';
    const conv = kind === 'group'
      ? { convId, kind, id: convId.slice(2) }
      : { convId, kind, id: convId.slice(2) };

    const entity = kind === 'group' ? data().groups.byId(conv.id) : data().users.byId(conv.id);
    if (!entity) { root.appendChild(views.notFoundCard('This conversation doesn\u2019t exist.')); return; }

    if (kind === 'private') data().conversations.markUserRead(conv.id);

    const settings = data().settings.get();
    const me = data().profile.get();

    const wrap = VC.el('<div class="chat-page"></div>');
    root.appendChild(wrap);

    /* Header */
    const isMember = kind !== 'group' || data().groups.isMember(conv.id);
    const isAdmin = kind === 'group' && entity.adminId === 'me';
    const header = VC.el(
      '<div class="card" style="display:flex;align-items:center;gap:12px;padding:10px 12px;margin-bottom:12px;">' +
        '<button class="back-btn" data-back aria-label="Back to chats">' + VC.icon('arrow-left') + '</button>' +
        '<a href="' + (kind === 'group' ? '#/groupDetail/' + conv.id : '#/user/' + conv.id) + '" style="display:flex;align-items:center;gap:12px;flex:1;min-width:0;color:inherit;text-decoration:none;">' +
          VC.avatar(entity, '', true) +
          '<div style="min-width:0;">' +
            '<p class="peer-name" style="font-weight:800;font-size:0.98rem;">' + VC.esc(entity.name) + '</p>' +
            '<p class="peer-status" style="font-size:0.75rem;color:var(--brand-500);font-weight:700;display:flex;align-items:center;gap:6px;">' +
              '<span class="dot"></span><span data-status>' + (kind === 'group' ? (entity.members || []).length + ' members' : 'Active now') + '</span>' +
            '</p>' +
          '</div>' +
        '</a>' +
        '<div class="popover-anchor">' +
          '<button class="icon-btn" data-chat-menu aria-label="Conversation options">' + VC.icon('more-vertical') + '</button>' +
          '<div class="popover">' +
            (kind === 'group'
              ? '<button class="popover-item" data-act="members">' + VC.icon('users') + 'Members</button>' +
                (isAdmin ? '<button class="popover-item" data-act="rename">' + VC.icon('edit-2') + 'Rename group</button>' : '') +
                '<div class="popover-divider"></div>' +
                (isMember ? '<button class="popover-item" data-act="leave">' + VC.icon('log-out') + 'Leave group</button>' : '') +
                (isAdmin ? '<button class="popover-item" data-act="delete" style="color:var(--danger);">' + VC.icon('trash-2') + 'Delete group</button>' : '')
              : '<a class="popover-item" href="#/user/' + conv.id + '">' + VC.icon('user') + 'View profile</a>' +
                '<button class="popover-item" data-act="clear" style="color:var(--danger);">' + VC.icon('trash-2') + 'Clear chat</button>') +
          '</div>' +
        '</div>' +
      '</div>'
    );
    wrap.appendChild(header);

    header.querySelector('[data-back]').addEventListener('click', () => VC.router.go('#/chats'));

    /* Messages */
    const msgList = VC.el('<div class="msg-list" aria-live="polite"></div>');
    wrap.appendChild(msgList);

    /* Reply state (per-conversation, survives in-session navigation) */
    let replyTo = null;

    function quotedHtml(m) {
      if (!m.replyToId) return '';
      const list = data().messages.list(convId);
      const orig = list.find((x) => x.id === m.replyToId);
      if (!orig) return '';
      return '<div class="quoted-in-bubble"><b>' + VC.esc(orig.sender === 'You' ? 'You' : orig.sender) + '</b> ' +
        VC.esc(orig.voice ? '🎤 Voice message' : (orig.text || '📷 Photo')).slice(0, 60) + '</div>';
    }

    function voiceHtml(m) {
      const bars = Array.from({ length: 14 }, (_, i) =>
        '<span data-bar="' + i + '" style="height:' + (5 + Math.floor(Math.abs(Math.sin(i * 1.7)) * 14)) + 'px"></span>').join('');
      return '<div class="voice-msg" data-voice="' + VC.esc(m.id) + '" data-dur="' + (m.voice || 0) + '">' +
        '<button class="voice-play" aria-label="Play voice message">' + VC.icon('play') + '</button>' +
        '<div class="voice-bars">' + bars + '</div>' +
        '<span class="voice-dur">' + VC.fmtDuration(m.voice || 0) + '</span>' +
      '</div>';
    }

    function messageHtml(m) {
      const isMe = m.sender === 'You';
      const time = VC.fmtClock(m.time);
      const reactions = (m.reactions || []).map((r) => '<button class="reaction-pill" data-react="' + VC.esc(m.id) + '" data-emoji="' + r + '">' + r + '</button>').join('');
      const senderTag = !isMe && kind === 'group' ? '<span class="msg-sender">' + VC.esc(m.sender) + '</span>' : '';
      const media = m.file
        ? (m.fileType === 'video'
          ? '<video class="msg-video" src="' + m.file + '" controls preload="metadata"></video>'
          : '<img class="msg-img" src="' + m.file + '" alt="Shared media">')
        : '';
      const receipt = isMe && settings.privacy.readReceipts
        ? '<span class="msg-receipt ' + (m.seen ? 'seen' : 'sent') + '">' + (m.seen ? '✓✓' : '✓') + '</span>'
        : '';
      const actions =
        '<span class="bubble-actions">' +
          '<button data-react="' + VC.esc(m.id) + '" data-emoji="❤️" aria-label="React heart">❤️</button>' +
          '<button data-react="' + VC.esc(m.id) + '" data-emoji="🔥" aria-label="React fire">🔥</button>' +
          '<button data-reply="' + VC.esc(m.id) + '" aria-label="Reply">' + VC.icon('corner-up-left') + '</button>' +
          (isMe ? '<button data-del="' + VC.esc(m.id) + '" aria-label="Delete message">' + VC.icon('trash-2') + '</button>' : '') +
        '</span>';

      return '<div class="msg-row ' + (isMe ? 'me' : 'other') + '" data-msg="' + VC.esc(m.id) + '">' +
        senderTag +
        '<div class="bubble">' + actions + quotedHtml(m) +
          (m.voice ? voiceHtml(m) : media + (m.text ? VC.esc(m.text) : '')) +
          '<div class="msg-time-row"><span>' + time + '</span>' + receipt + '</div>' +
        '</div>' +
        (reactions ? '<div class="msg-reactions">' + reactions + '</div>' : '') +
      '</div>';
    }

    let typingRow = null;

    function renderMessages() {
      const msgs = data().messages.list(convId);
      const atBottom = msgList.scrollHeight - msgList.scrollTop - msgList.clientHeight < 80;
      msgList.innerHTML = msgs.length
        ? msgs.map(messageHtml).join('')
        : '<div class="empty-state" style="padding:32px 16px;"><div class="empty-icon">' + VC.icon(kind === 'group' ? 'users' : 'message-circle') + '</div>' +
          '<h4>No messages yet</h4><p>' + (kind === 'group' ? 'Say hi to the community!' : 'Break the ice with a vibe.') + '</p></div>';
      if (typingRow && typingRow.isConnected) msgList.appendChild(typingRow);
      if (atBottom || true) msgList.scrollTop = msgList.scrollHeight;
      if (window.feather) feather.replace();
    }

    renderMessages();

    /* Simulated read receipts for my messages */
    if (settings.privacy.readReceipts) {
      setTimeout(() => {
        data().messages.markSeenUpTo(convId);
        const stillHere = document.body.contains(wrap) && VC.router.current().name === 'chat';
        if (stillHere) renderMessages();
      }, 2500);
    }

    /* Simulated typing + auto-reply (private chats only, demo data) */
    function simulateReply() {
      if (kind !== 'group' && settings.privacy.showTyping) {
        setTimeout(() => {
          if (!document.body.contains(wrap) || VC.router.current().key !== '/chat/' + convId) return;
          typingRow = VC.el('<div class="typing-row">' + VC.avatar(entity, 'avatar-sm', true) +
            '<span class="typing-dots"><span></span><span></span><span></span></span><span>typing…</span></div>');
          msgList.appendChild(typingRow);
          msgList.scrollTop = msgList.scrollHeight;

          setTimeout(() => {
            if (!document.body.contains(wrap)) return;
            const reply = AUTO_REPLIES[Math.floor(Math.random() * AUTO_REPLIES.length)];
            data().messages.send(convId, { id: VC.uid(), sender: entity.name, text: reply, time: Date.now(), reactions: [] });
            typingRow = null;
            if (VC.router.current().key === '/chat/' + convId) renderMessages();
          }, 1800 + Math.random() * 1400);
        }, 900);
      }
    }

    /* Composer */
    const composer = VC.el('<div class="chat-composer-wrap"></div>');
    wrap.appendChild(composer);

    const emojiSet = ['❤️', '😂', '🔥', '🙌', '👍', '✨', '😍', '😢', '🤔', '😎', '💯', '💀', '🚀', '🎉', '👀', '👋', '⚡', '🌈'];
    const emojiDrawer = VC.el('<div class="emoji-drawer">' + emojiSet.map((e) => '<button class="emoji-item">' + e + '</button>').join('') + '</div>');
    composer.appendChild(emojiDrawer);

    const replyBar = VC.el('<div class="reply-quote" style="display:none;"><div><div class="rq-author"></div><div class="rq-text"></div></div><button aria-label="Cancel reply">' + VC.icon('x') + '</button></div>');
    composer.appendChild(replyBar);

    const row = VC.el(
      '<div class="chat-composer">' +
        '<button class="round-btn" data-emoji aria-label="Emoji">' + VC.icon('smile') + '</button>' +
        '<button class="round-btn" data-attach aria-label="Attach image">' + VC.icon('paperclip') + '</button>' +
        '<textarea rows="1" data-input placeholder="Vibe something…" aria-label="Message"></textarea>' +
        '<button class="round-btn" data-mic aria-label="Voice message">' + VC.icon('mic') + '</button>' +
        '<button class="send-btn" data-send aria-label="Send">' + VC.icon('send') + '</button>' +
      '</div>'
    );
    composer.appendChild(row);

    const input = row.querySelector('[data-input]');
    input.value = sessionStorage.getItem(draftKey(convId)) || '';

    function autosize() {
      input.style.height = 'auto';
      input.style.height = Math.min(input.scrollHeight, 110) + 'px';
    }
    input.addEventListener('input', () => {
      autosize();
      sessionStorage.setItem(draftKey(convId), input.value);
    });

    function updateReplyBar() {
      if (!replyTo) { replyBar.style.display = 'none'; return; }
      const orig = data().messages.list(convId).find((m) => m.id === replyTo);
      if (!orig) { replyTo = null; replyBar.style.display = 'none'; return; }
      replyBar.style.display = 'flex';
      replyBar.querySelector('.rq-author').textContent = orig.sender === 'You' ? 'You' : orig.sender;
      replyBar.querySelector('.rq-text').textContent = orig.voice ? '🎤 Voice message' : (orig.text || '📷 Photo');
      if (window.feather) feather.replace();
    }

    replyBar.querySelector('button').addEventListener('click', () => { replyTo = null; updateReplyBar(); });

    function send() {
      const text = input.value.trim();
      if (!text) return;
      const msg = data().messages.send(convId, {
        id: VC.uid(), sender: 'You', text, time: Date.now(),
        reactions: [], replyToId: replyTo || undefined
      });
      input.value = '';
      sessionStorage.removeItem(draftKey(convId));
      autosize();
      replyTo = null;
      updateReplyBar();
      renderMessages();
      data().activity.track(2, 'message');
      simulateReply();
      return msg;
    }

    row.querySelector('[data-send]').addEventListener('click', send);
    input.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(); }
    });

    emojiDrawer.addEventListener('click', (e) => {
      const item = e.target.closest('.emoji-item');
      if (item) { input.value += item.textContent; sessionStorage.setItem(draftKey(convId), input.value); input.focus(); }
    });
    row.querySelector('[data-emoji]').addEventListener('click', () => emojiDrawer.classList.toggle('open'));

    row.querySelector('[data-attach]').addEventListener('click', () => {
      const f = document.createElement('input');
      f.type = 'file'; f.accept = 'image/*,video/*';
      f.onchange = async () => {
        const file = f.files[0];
        if (!file) return;
        const url = await VC.readFile(file);
        data().messages.send(convId, {
          id: VC.uid(), sender: 'You', text: '', file: url,
          fileType: file.type.startsWith('video') ? 'video' : 'image',
          time: Date.now(), reactions: [], replyToId: replyTo || undefined
        });
        replyTo = null; updateReplyBar();
        renderMessages();
        data().activity.track(2, 'message');
        simulateReply();
      };
      f.click();
    });

    /* Simulated voice message: a UI demo — no microphone is accessed */
    let recording = null;
    row.querySelector('[data-mic]').addEventListener('click', () => {
      if (recording) return;
      const bar = VC.el('<div class="record-bar"><span class="record-dot"></span><span data-rec-time>0:00</span>' +
        '<span style="margin-left:auto;font-size:0.75rem;font-weight:600;">demo recording</span>' +
        '<button class="btn btn-danger btn-sm" data-rec-cancel>Cancel</button>' +
        '<button class="btn btn-primary btn-sm" data-rec-send>Send</button></div>');
      row.style.display = 'none';
      composer.appendChild(bar);

      let secs = 0;
      const timer = setInterval(() => {
        secs += 1;
        bar.querySelector('[data-rec-time]').textContent = VC.fmtDuration(secs);
      }, 1000);

      function stop() {
        clearInterval(timer);
        bar.remove();
        row.style.display = '';
      }

      bar.querySelector('[data-rec-cancel]').addEventListener('click', stop);
      bar.querySelector('[data-rec-send]').addEventListener('click', () => {
        const dur = Math.max(1, secs);
        data().messages.send(convId, {
          id: VC.uid(), sender: 'You', voice: dur, text: '', time: Date.now(),
          reactions: [], replyToId: replyTo || undefined
        });
        replyTo = null; updateReplyBar();
        stop();
        renderMessages();
        data().activity.track(2, 'message');
        simulateReply();
      });
    });

    /* Simulated playback for voice bubbles */
    msgList.addEventListener('click', (e) => {
      const reactBtn = e.target.closest('[data-react]');
      if (reactBtn) {
        data().messages.react(convId, reactBtn.getAttribute('data-react'), reactBtn.getAttribute('data-emoji'));
        renderMessages();
        return;
      }
      const replyBtn = e.target.closest('[data-reply]');
      if (replyBtn) {
        replyTo = replyBtn.getAttribute('data-reply');
        updateReplyBar();
        input.focus();
        return;
      }
      const delBtn = e.target.closest('[data-del]');
      if (delBtn) {
        if (VC.confirm('Delete this message?')) {
          data().messages.remove(convId, delBtn.getAttribute('data-del'));
          renderMessages();
        }
        return;
      }
      const voice = e.target.closest('[data-voice]');
      if (voice && !e.target.closest('.voice-play')) return;
      if (voice) {
        const dur = Number(voice.getAttribute('data-dur')) || 3;
        const playBtn = voice.querySelector('.voice-play');
        if (playBtn.dataset.playing) return;
        playBtn.dataset.playing = '1';
        playBtn.innerHTML = VC.icon('pause');
        const bars = voice.querySelectorAll('[data-bar]');
        let i = 0;
        const step = Math.max(1, Math.floor(bars.length / (dur * 8)));
        const iv = setInterval(() => {
          i += step;
          bars.forEach((b, bi) => b.classList.toggle('played', bi <= i));
          if (i >= bars.length) {
            clearInterval(iv);
            delete playBtn.dataset.playing;
            playBtn.innerHTML = VC.icon('play');
            bars.forEach((b) => b.classList.remove('played'));
          }
          if (window.feather) feather.replace();
        }, (dur * 1000) / (bars.length / step));
        if (window.feather) feather.replace();
      }
    });

    /* Conversation menu */
    const menuBtn = header.querySelector('[data-chat-menu]');
    const menuPop = header.querySelector('.popover');
    VC.bindPopover(menuBtn, menuPop);

    menuPop.addEventListener('click', (e) => {
      const act = e.target.closest('[data-act]');
      if (!act) return;
      VC.closePopovers();
      const action = act.getAttribute('data-act');

      if (action === 'members') { VC.router.go('#/groupDetail/' + conv.id); }
      else if (action === 'rename') {
        const name = VC.prompt('New group name', entity.name);
        if (name && name.trim()) {
          data().groups.update(conv.id, { name: name.trim() });
          VC.toast('Group renamed', 'success');
          VC.router.render();
        }
      } else if (action === 'leave') {
        if (VC.confirm('Leave "' + entity.name + '"?')) {
          data().groups.toggleMembership(conv.id);
          VC.toast('You left ' + entity.name);
          VC.router.go('#/chats');
        }
      } else if (action === 'delete') {
        if (VC.confirm('Delete "' + entity.name + '" and all its messages?')) {
          data().groups.remove(conv.id);
          VC.toast('Group deleted');
          VC.router.go('#/groups');
        }
      } else if (action === 'clear') {
        if (VC.confirm('Clear all messages in this chat?')) {
          data().messages.clear(convId);
          renderMessages();
          VC.toast('Chat cleared');
        }
      }
    });
  };
})();
