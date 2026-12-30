// Reporting a post or a member to the owner.
import { useState } from 'react';
import { messageFor } from '../../data/messages';
import { sendReport } from '../../data/safety';
import type { Reported } from './report-post-sheet';
import { ReportPostSheet } from './report-post-sheet';
import { reportReasons } from './report-sheet';

type Props = {
  /** Absent when the report is about the member and not one post. */
  postId?: string;
  memberId: string;
  preview: Reported;
  ownerName: string;
  onDone: (note: string) => void;
  onClose: () => void;
};

export function ReportFlow({ postId, memberId, preview, ownerName, onDone, onClose }: Props) {
  const [reason, setReason] = useState(reportReasons[0]!);
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);
  const send = async () => {
    setBusy(true);
    try {
      await sendReport({ post: postId, member: memberId, reason, note });
      onDone(`Sent to ${ownerName}`);
    } catch (failure) {
      onDone(messageFor(failure));
    }
  };
  return (
    <ReportPostSheet
      title={postId ? 'Report this post' : `Report ${preview.name}`}
      preview={preview}
      reason={reason}
      onReason={setReason}
      note={note}
      onNote={setNote}
      sendLabel={`Send to ${ownerName}`}
      footnote={`${ownerName} is the owner. ${preview.name.split(' ')[0]} is not told.`}
      busy={busy}
      onSend={() => void send()}
      onClose={onClose}
    />
  );
}
