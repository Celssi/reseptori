'use client';

import {
  Box,
  Container,
  Flex,
  Heading,
  HStack,
  IconButton,
  Button,
  useDisclosure,
  VStack,
  Text,
  useBreakpointValue,
  Input,
  Image,
} from '@chakra-ui/react';
import {
  LogOut,
  Menu as MenuIcon,
  Download,
  Search,
  Plus,
  FileDown,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useColorModeValue } from '@/components/ui/color-mode';
import {
  DrawerRoot,
  DrawerContent,
  DrawerHeader,
  DrawerBody,
  DrawerCloseTrigger,
} from '@/components/ui/drawer';
import {
  MenuRoot,
  MenuTrigger,
  MenuContent,
  MenuItem,
} from '@/components/ui/menu';
import { Avatar } from '@/components/ui/avatar';
import { CategoryFilterSelect } from '@/components/CategoryFilterSelect';

const EMPTY_CATEGORIES: string[] = [];

const DEFAULT_CATEGORIES = [
  'Alkuruoat',
  'Jälkiruuat',
  'Kastikkeet',
  'Keitot',
  'Leivonnaiset',
  'Leivät',
  'Lisukkeet',
  'Muut taikinat',
  'Naposteltavat',
  'Pataruuat',
  'Puurot',
  'Salaatit',
  'Smoothiet ja juomat',
  'Uuniruuat',
];

interface AppHeaderProps {
  onAddRecipe?: () => void;
  onSearch?: (searchTerm: string) => void;
  searchTerm?: string;
  onCategoryFilter?: (category: string) => void;
  selectedCategory?: string;
  availableCategories?: string[];
  isInstallable?: boolean;
  onInstall?: () => void;
  showSearch?: boolean;
  onExportRecipes?: () => void;
}

interface HeaderSearchFieldsProps {
  searchTerm: string;
  selectedCategory: string;
  categoriesToShow: string[];
  onSearch?: (searchTerm: string) => void;
  onCategoryFilter?: (category: string) => void;
  layout: 'desktop' | 'mobile';
}

function HeaderSearchFields({
  searchTerm,
  selectedCategory,
  categoriesToShow,
  onSearch,
  onCategoryFilter,
  layout,
}: HeaderSearchFieldsProps) {
  const isDesktop = layout === 'desktop';

  const searchInput = (
    <Box
      position="relative"
      flex={isDesktop ? 1 : undefined}
      w={isDesktop ? undefined : 'full'}
      minW={isDesktop ? '9rem' : undefined}
    >
      <Input
        placeholder="Etsi reseptejä"
        aria-label="Etsi reseptejä"
        value={searchTerm}
        onChange={e => onSearch?.(e.target.value)}
        pl={10}
      />
      <Box
        position="absolute"
        left={3}
        top="50%"
        transform="translateY(-50%)"
        color="fg.muted"
        pointerEvents="none"
        lineHeight={0}
      >
        <Search size={16} />
      </Box>
    </Box>
  );

  const categorySelect = (
    <CategoryFilterSelect
      w={isDesktop ? undefined : 'full'}
      minW={isDesktop ? undefined : 'unset'}
      value={selectedCategory}
      onChange={v => onCategoryFilter?.(v)}
      categories={categoriesToShow}
    />
  );

  if (isDesktop) {
    return (
      <HStack gap={3} flex={1} maxW="3xl" mx={6} minW={0}>
        {searchInput}
        {categorySelect}
      </HStack>
    );
  }

  return (
    <VStack gap={3} pb={3} w="full">
      {searchInput}
      {categorySelect}
    </VStack>
  );
}

interface HeaderDesktopActionsProps {
  onAddRecipe?: () => void;
  onExportRecipes?: () => void;
  isInstallable?: boolean;
  onInstall?: () => void;
  onSignOut: () => Promise<void>;
  userDisplayName?: string | null;
  userPhotoUrl?: string | null;
}

function HeaderDesktopActions({
  onAddRecipe,
  onExportRecipes,
  isInstallable,
  onInstall,
  onSignOut,
  userDisplayName,
  userPhotoUrl,
}: HeaderDesktopActionsProps) {
  return (
    <HStack gap={4}>
      <Button onClick={onAddRecipe} colorPalette="orange" size="sm">
        <Plus size={16} />
        Lisää Resepti
      </Button>

      <Button
        onClick={onExportRecipes}
        size="sm"
        variant="outline"
        colorPalette="gray"
      >
        <FileDown size={16} />
        Vie Reseptit
      </Button>

      {isInstallable && (
        <Button
          onClick={onInstall}
          size="sm"
          colorPalette="gray"
          variant="outline"
        >
          <Download size={16} />
          Asenna Sovellus
        </Button>
      )}

      <MenuRoot>
        <MenuTrigger asChild>
          <IconButton variant="ghost" aria-label="User menu">
            <Avatar
              size="sm"
              name={userDisplayName || ''}
              src={userPhotoUrl || ''}
            />
          </IconButton>
        </MenuTrigger>
        <MenuContent>
          <MenuItem value="user-info" fontSize="sm">
            {userDisplayName}
          </MenuItem>
          <MenuItem value="sign-out" onClick={onSignOut} fontSize="sm">
            <LogOut size={16} />
            Kirjaudu Ulos
          </MenuItem>
        </MenuContent>
      </MenuRoot>
    </HStack>
  );
}

interface HeaderMobileDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  onAddRecipe?: () => void;
  onExportRecipes?: () => void;
  isInstallable?: boolean;
  onInstall?: () => void;
  onSignOut: () => Promise<void>;
  userDisplayName?: string | null;
  userEmail?: string | null;
  userPhotoUrl?: string | null;
}

function HeaderMobileDrawer({
  isOpen,
  onClose,
  onAddRecipe,
  onExportRecipes,
  isInstallable,
  onInstall,
  onSignOut,
  userDisplayName,
  userEmail,
  userPhotoUrl,
}: HeaderMobileDrawerProps) {
  return (
    <DrawerRoot
      open={isOpen}
      placement="end"
      onOpenChange={e => !e.open && onClose()}
    >
      <DrawerContent>
        <DrawerCloseTrigger />
        <DrawerHeader borderBottomWidth="1px">
          <VStack align="start" gap={2}>
            <Text fontSize="lg" fontWeight="bold">
              Valikko
            </Text>
            <HStack gap={3}>
              <Avatar
                size="sm"
                name={userDisplayName || ''}
                src={userPhotoUrl || ''}
              />
              <VStack align="start" gap={0}>
                <Text fontSize="sm" fontWeight="medium">
                  {userDisplayName || 'Käyttäjä'}
                </Text>
                <Text fontSize="xs" color="gray.500">
                  {userEmail}
                </Text>
              </VStack>
            </HStack>
          </VStack>
        </DrawerHeader>

        <DrawerBody pt={6}>
          <VStack align="start" gap={4} w="full">
            <Button
              onClick={() => {
                onAddRecipe?.();
                onClose();
              }}
              w="full"
              justifyContent="flex-start"
              size="md"
              colorPalette="orange"
            >
              <Plus size={16} />
              Lisää Uusi Resepti
            </Button>

            <Button
              onClick={() => {
                onExportRecipes?.();
                onClose();
              }}
              w="full"
              justifyContent="flex-start"
              size="md"
              variant="outline"
              colorPalette="gray"
            >
              <FileDown size={16} />
              Vie Reseptit
            </Button>

            {isInstallable && (
              <Button
                onClick={() => {
                  onInstall?.();
                  onClose();
                }}
                w="full"
                justifyContent="flex-start"
                size="md"
                colorPalette="gray"
                variant="outline"
                mt={4}
              >
                <Download size={16} />
                Asenna Sovellus
              </Button>
            )}

            <Box borderTop="1px" borderColor="gray.200" w="full" pt={4} mt={6}>
              <Button
                variant="ghost"
                onClick={onSignOut}
                w="full"
                justifyContent="flex-start"
                size="md"
                colorPalette="red"
              >
                <LogOut size={16} />
                Kirjaudu Ulos
              </Button>
            </Box>
          </VStack>
        </DrawerBody>
      </DrawerContent>
    </DrawerRoot>
  );
}

export default function AppHeader({
  onAddRecipe,
  onSearch,
  searchTerm = '',
  onCategoryFilter,
  selectedCategory = '',
  availableCategories = EMPTY_CATEGORIES,
  isInstallable,
  onInstall,
  showSearch = true,
  onExportRecipes,
}: AppHeaderProps) {
  const { user, signOut } = useAuth();
  const bgColor = useColorModeValue('white', 'gray.800');
  const borderColor = useColorModeValue('gray.200', 'gray.700');
  const { open: isOpen, onOpen, onClose } = useDisclosure();
  const isMobile = useBreakpointValue({ base: true, lg: false });
  const iconSize = useBreakpointValue({ base: 24, md: 20 });

  const categoriesToShow =
    availableCategories.length > 0
      ? [...availableCategories].sort()
      : DEFAULT_CATEGORIES;

  const handleSignOut = async () => {
    try {
      await signOut();
      onClose();
    } catch (error) {
      console.error('Error signing out:', error);
    }
  };

  return (
    <>
      <Box
        bg={bgColor}
        borderBottom="1px"
        borderColor={borderColor}
        position="sticky"
        top={0}
        zIndex={100}
      >
        <Container maxW="6xl" px={{ base: 3, md: 6 }}>
          <Flex align="center" justify="space-between" py={{ base: 3, md: 4 }}>
            <HStack gap={3}>
              <Image
                src="/icons/icon-192x192.png"
                alt="Reseptori logo"
                boxSize={{ base: '32px', md: '40px' }}
                borderRadius="full"
              />
              <Heading size={{ base: 'md', md: 'lg' }} color="orange.500">
                Reseptori
              </Heading>
            </HStack>

            {!isMobile && showSearch && (
              <HeaderSearchFields
                layout="desktop"
                searchTerm={searchTerm}
                selectedCategory={selectedCategory}
                categoriesToShow={categoriesToShow}
                onSearch={onSearch}
                onCategoryFilter={onCategoryFilter}
              />
            )}

            {!isMobile && (
              <HeaderDesktopActions
                onAddRecipe={onAddRecipe}
                onExportRecipes={onExportRecipes}
                isInstallable={isInstallable}
                onInstall={onInstall}
                onSignOut={handleSignOut}
                userDisplayName={user?.displayName || user?.email}
                userPhotoUrl={user?.photoURL}
              />
            )}

            {isMobile && (
              <IconButton
                onClick={onOpen}
                variant="ghost"
                aria-label="Open menu"
                size={{ base: 'md', md: 'sm' }}
                minH={{ base: '40px', md: 'auto' }}
                minW={{ base: '40px', md: 'auto' }}
              >
                <MenuIcon size={iconSize} />
              </IconButton>
            )}
          </Flex>

          {isMobile && showSearch && (
            <HeaderSearchFields
              layout="mobile"
              searchTerm={searchTerm}
              selectedCategory={selectedCategory}
              categoriesToShow={categoriesToShow}
              onSearch={onSearch}
              onCategoryFilter={onCategoryFilter}
            />
          )}
        </Container>
      </Box>

      <HeaderMobileDrawer
        isOpen={isOpen}
        onClose={onClose}
        onAddRecipe={onAddRecipe}
        onExportRecipes={onExportRecipes}
        isInstallable={isInstallable}
        onInstall={onInstall}
        onSignOut={handleSignOut}
        userDisplayName={user?.displayName || user?.email}
        userEmail={user?.email}
        userPhotoUrl={user?.photoURL}
      />
    </>
  );
}
