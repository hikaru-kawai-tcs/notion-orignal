import { FC } from 'react';
import { Item } from './Item';
import { NoteList } from '../NoteList';
import UserItem from './UserItem';
import { Plus, Search } from 'lucide-react';
import { useCurrentUserStore } from '@/modules/auth/current-user.state';
import { useNoteStore } from '@/modules/notes/note.state';
import { noteRepository } from '@/modules/notes/note.repository';
import { useNavigate } from 'react-router-dom';
import { authRepository } from '@/modules/auth/auth.repository';

type Props = {
  onSearchButtonClicked: () => void;
};

const SideBar: FC<Props> = ({ onSearchButtonClicked }) => {
  const navigate = useNavigate();
  const currentUserStore = useCurrentUserStore();
  const noteStore = useNoteStore();

  const createNote = async () => {
    try {
      console.log('Creating note from sidebar...', { userId: currentUserStore.currentUser?.id });
      const newNote = await noteRepository.create(
        currentUserStore.currentUser!.id,
        {}
      );
      console.log('Note created:', newNote);
      noteStore.set([newNote]);
      navigate(`/notes/${newNote.id}`);
    } catch (error: any) {
      console.error('Failed to create note:', error);
      alert(`ノート作成に失敗しました: ${error.message}`);
    }
  };

  const signout = async () => {
    await authRepository.signout();
    currentUserStore.set(undefined);
    noteStore.clear();
  };

  return (
    <>
      <aside className="group/sidebar h-full bg-neutral-100 overflow-y-auto relative flex flex-col w-60">
        <div>
          <div>
            <UserItem user={currentUserStore.currentUser!} signout={signout} />
            <Item label="検索" icon={Search} onClick={onSearchButtonClicked} />
          </div>
          <div className="mt-4">
            <NoteList />
            <Item label="ノートを作成" icon={Plus} onClick={createNote} />
          </div>
        </div>
      </aside>
      <div className="absolute top-0 z-[99999] left-60 w-[calc(100%-240px)]"></div>
    </>
  );
};

export default SideBar;
