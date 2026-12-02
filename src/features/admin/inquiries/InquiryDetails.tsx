import {
  Building2,
  Calendar,
  Clock,
  ExternalLink,
  FileText,
  Layers,
  LayoutGrid,
  Mail,
  UserRound,
} from 'lucide-react'
import type { InquiryRecord, InquiryStatus } from '@/data'
import { inquiryStatuses } from '@/services'
import { AdminDialog } from '../components/AdminDialog'
import { DataRow, DialogPanel } from '../components/DialogKit'
import { Dropdown } from '../components/Dropdown'
import * as D from '../components/styles/dialog.styled'
import * as U from '../components/styles/admin-ui.styled'
import { formatDate, formatDateTime } from '../format'
import { inquiryStatusMeta } from './inquiryStatus'
import * as S from './styles/inquiry-details.styled'

type InquiryDetailsProps = {
  inquiry: InquiryRecord
  returnFocusTo: HTMLElement | null
  onClose: () => void
  onStatusChange: (status: InquiryStatus) => void
}

/** Read-only inquiry view: banner, information panels, and the reply action. */
export function InquiryDetails({
  inquiry,
  returnFocusTo,
  onClose,
  onStatusChange,
}: InquiryDetailsProps) {
  const notGiven = <U.Muted>Not given</U.Muted>

  return (
    <AdminDialog
      title={`Inquiry from ${inquiry.fullName}`}
      icon={<Mail size={24} strokeWidth={2} aria-hidden="true" />}
      subtitle={`Submitted on ${formatDateTime(inquiry.submittedAt)}`}
      closeLabel="Close inquiry details"
      onClose={onClose}
      returnFocusTo={returnFocusTo}
      footer={
        <>
          <S.StatusGroup>
            <S.StatusLabel>Status</S.StatusLabel>
            <Dropdown
              aria-label="Inquiry status"
              value={inquiry.status}
              onChange={(next) => onStatusChange(next as InquiryStatus)}
              options={inquiryStatuses.map((value) => ({
                value,
                label: inquiryStatusMeta[value].label,
              }))}
            />
          </S.StatusGroup>
          <U.PrimaryAnchor href={`mailto:${inquiry.email}`}>
            <Mail size={16} strokeWidth={2} aria-hidden="true" />
            Reply by email
          </U.PrimaryAnchor>
        </>
      }
    >
      <D.Sections>
        <DialogPanel id="inquiry-panel-info" icon={UserRound} title="Inquiry information">
          <D.Grid>
            <DataRow icon={UserRound} label="Full name">
              {inquiry.fullName}
            </DataRow>
            <DataRow icon={Mail} label="Email">
              <D.DataLink href={`mailto:${inquiry.email}`}>
                {inquiry.email}
                <ExternalLink size={14} strokeWidth={2} aria-hidden="true" />
              </D.DataLink>
            </DataRow>
            <DataRow icon={Building2} label="Business / company">
              {inquiry.company ?? notGiven}
            </DataRow>
            <DataRow icon={LayoutGrid} label="Project type">
              {inquiry.projectType ?? notGiven}
            </DataRow>
            <DataRow icon={Layers} label="Budget range">
              {inquiry.budgetRange ?? <U.Muted>Not sure yet</U.Muted>}
            </DataRow>
            <DataRow icon={Clock} label="Submitted">
              <time dateTime={inquiry.submittedAt}>
                {formatDateTime(inquiry.submittedAt)}
              </time>
            </DataRow>
            <DataRow icon={Calendar} label="Target launch date">
              {inquiry.targetLaunchDate ? (
                formatDate(inquiry.targetLaunchDate)
              ) : (
                <U.Muted>Not given</U.Muted>
              )}
            </DataRow>
          </D.Grid>
        </DialogPanel>

        <DialogPanel id="inquiry-panel-details" icon={FileText} title="Project details">
          <D.DataText>{inquiry.details}</D.DataText>
        </DialogPanel>
      </D.Sections>
    </AdminDialog>
  )
}
