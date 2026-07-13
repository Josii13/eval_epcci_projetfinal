import { useRef } from 'react';
import { Modal, Input, Button, Typography, App, Space, Divider, Tooltip } from 'antd';
import {
  CopyOutlined, WhatsAppOutlined, MailOutlined, MessageOutlined,
  ShareAltOutlined, DownloadOutlined,
} from '@ant-design/icons';
import { QRCodeCanvas } from 'qrcode.react';

const { Paragraph, Text } = Typography;

export default function LienEvaluationModal({ open, onClose, lien, campagne }) {
  const { message } = App.useApp();
  const qrRef = useRef(null);

  const enseignant = campagne?.enseignant
    ? `${campagne.enseignant.nom} ${campagne.enseignant.prenoms}`
    : "l'enseignant";
  const matiere = campagne?.matiere?.libelle || '';

  const messageTexte =
    `Bonjour, merci d'évaluer le cours de ${matiere} dispensé par ${enseignant}. ` +
    `Votre avis est anonyme : ${lien}`;

  const copier = async () => {
    try {
      await navigator.clipboard.writeText(lien);
      message.success('Lien copié dans le presse-papiers');
    } catch {
      message.warning('Copie impossible, sélectionnez le lien manuellement');
    }
  };

  const partagerWhatsApp = () => {
    window.open(`https://wa.me/?text=${encodeURIComponent(messageTexte)}`, '_blank');
  };

  const partagerEmail = () => {
    const sujet = `Évaluation du cours de ${matiere}`;
    window.location.href = `mailto:?subject=${encodeURIComponent(sujet)}&body=${encodeURIComponent(messageTexte)}`;
  };

  const partagerSMS = () => {
    window.location.href = `sms:?&body=${encodeURIComponent(messageTexte)}`;
  };

  const partageNatif = async () => {
    if (navigator.share) {
      try {
        await navigator.share({ title: 'Évaluation EPCCI', text: messageTexte, url: lien });
      } catch { /* annulé par l'utilisateur */ }
    } else {
      copier();
      message.info('Partage natif indisponible : lien copié');
    }
  };

  const telechargerQR = () => {
    const canvas = qrRef.current?.querySelector('canvas');
    if (!canvas) return;
    const url = canvas.toDataURL('image/png');
    const a = document.createElement('a');
    a.href = url;
    a.download = `qr-evaluation-${campagne?.matiere?.code || 'campagne'}.png`;
    a.click();
    message.success('QR code téléchargé');
  };

  return (
    <Modal
      open={open}
      onCancel={onClose}
      footer={[<Button key="close" onClick={onClose}>Fermer</Button>]}
      title={<span><ShareAltOutlined /> Partager l'évaluation</span>}
    >
      {campagne && (
        <Paragraph type="secondary">
          Partagez ce lien (ou le QR code) aux étudiants de la classe{' '}
          <Text strong>{campagne.classe?.filiere} {campagne.classe?.niveau}</Text> pour évaluer{' '}
          <Text strong>{enseignant}</Text>.
        </Paragraph>
      )}

      <Space.Compact style={{ width: '100%' }}>
        <Input value={lien} readOnly />
        <Button type="primary" icon={<CopyOutlined />} onClick={copier}>Copier</Button>
      </Space.Compact>

      <Divider style={{ margin: '18px 0 12px' }}>Partager via</Divider>
      <Space wrap size={10} style={{ width: '100%', justifyContent: 'center' }}>
        <Tooltip title="WhatsApp">
          <Button shape="round" icon={<WhatsAppOutlined />} onClick={partagerWhatsApp} style={{ color: '#25D366', borderColor: '#25D366' }}>
            WhatsApp
          </Button>
        </Tooltip>
        <Tooltip title="Email">
          <Button shape="round" icon={<MailOutlined />} onClick={partagerEmail}>Email</Button>
        </Tooltip>
        <Tooltip title="SMS">
          <Button shape="round" icon={<MessageOutlined />} onClick={partagerSMS}>SMS</Button>
        </Tooltip>
        <Tooltip title="Autres applications (mobile)">
          <Button shape="round" icon={<ShareAltOutlined />} onClick={partageNatif}>Autre</Button>
        </Tooltip>
      </Space>

      <Divider style={{ margin: '18px 0 12px' }}>QR Code</Divider>
      <div ref={qrRef} style={{ display: 'grid', placeItems: 'center', padding: 8, gap: 12 }}>
        {lien && <QRCodeCanvas value={lien} size={190} includeMargin level="M" />}
        <Button icon={<DownloadOutlined />} onClick={telechargerQR}>Télécharger le QR (PNG)</Button>
      </div>
    </Modal>
  );
}
