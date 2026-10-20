import { useState } from "react";
import { Form } from "antd";
import { useCreateTengkulak, useLinkTengkulak, useLookupTengkulak, useTengkulakList } from "../../react-query/useTengkulak";
import { PHONE_PATTERN, type Tengkulak } from "../../service/tengkulak/model";

export interface TengkulakFormValues {
  name: string;
  businessType: string;
  phone: string;
  postalCode: string;
  address: string;
  email?: string;
  createAccount: boolean;
}

export function useForm() {
  const [page, setPage] = useState(1);
  const tengkulakQuery = useTengkulakList({ page, limit: 10 });
  const createTengkulak = useCreateTengkulak();
  const linkTengkulak = useLinkTengkulak();
  const lookupTengkulak = useLookupTengkulak();

  const [modalOpen, setModalOpen] = useState(false);
  const [detail, setDetail] = useState<Tengkulak | null>(null);
  // Tengkulak lain dengan nomor HP yang sama (di dapur ini atau dapur lain).
  const [duplicate, setDuplicate] = useState<Tengkulak | null>(null);
  const [form] = Form.useForm<TengkulakFormValues>();

  const openCreateModal = () => {
    form.resetFields();
    form.setFieldsValue({ createAccount: false });
    setDuplicate(null);
    setModalOpen(true);
  };

  const closeModal = () => setModalOpen(false);

  const handlePhoneChange = (phone: string) => {
    setDuplicate(null);
    if (!PHONE_PATTERN.test(phone)) return;
    lookupTengkulak.mutate(phone, {
      // Abaikan hasil kalau nomornya sudah diganti lagi sebelum respons datang.
      onSuccess: (found) => {
        if (form.getFieldValue("phone") === phone) setDuplicate(found);
      },
    });
  };

  const handleLink = async (tengkulak: Tengkulak) => {
    await linkTengkulak.mutateAsync(tengkulak.id);
    closeModal();
  };

  const handleSubmit = async (values: TengkulakFormValues) => {
    await createTengkulak.mutateAsync({ ...values, email: values.email || undefined });
    closeModal();
  };

  return {
    page,
    setPage,
    tengkulakQuery,
    form,
    modalOpen,
    openCreateModal,
    closeModal,
    detail,
    setDetail,
    duplicate,
    handlePhoneChange,
    handleLink,
    isLinking: linkTengkulak.isPending,
    handleSubmit,
    isSaving: createTengkulak.isPending,
  };
}
