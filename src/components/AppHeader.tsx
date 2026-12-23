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
  chakra,
} from '@chakra-ui/react';
import {
  LogOut,
  Menu as MenuIcon,
  Download,
  Search,
  Plus,
  FileDown,
  FileUp,
  BookOpen,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useColorModeValue } from '@/components/ui/color-mode';
import {
  DrawerRoot,
  DrawerContent,
  DrawerHeader,
  DrawerBody,
  DrawerCloseTrigger,
  DrawerTitle,
} from '@/components/ui/drawer';
import {
  MenuRoot,
  MenuTrigger,
  MenuContent,
  MenuItem,
} from '@/components/ui/menu';
import { Avatar } from '@/components/ui/avatar';
import { ColorModeButton } from '@/components/ui/color-mode';
import { CategoryFilterSelect } from '@/components/CategoryFilterSelect';

const EMPTY_CATEGORIES: string[] = [];
const MOBILE_MENU_ID = 'reseptori-mobiilivalikko';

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
  onImportRecipes?: () => void;
  /** Set outside the list view: logo and menu link go back to the list. */
  onBackToList?: () => void;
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
  const inputBg = useColorModeValue('cream.card', 'bg.panel');
  const inputBorder = useColorModeValue('gray.300', 'gray.600');
  const placeholderColor = useColorModeValue('gray.600', 'fg.subtle');
  const searchIconColor = useColorModeValue('gray.600', 'fg.subtle');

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
        type="search"
        enterKeyHint="search"
        value={searchTerm}
        onChange={e => onSearch?.(e.target.value)}
        pl={10}
        h="44px"
        bg={inputBg}
        borderColor={inputBorder}
        _placeholder={{ color: placeholderColor }}
        _focusVisible={{
          borderColor: '#c2410c',
          boxShadow: '0 0 0 1px #c2410c',
          outline: 'none',
        }}
      />
      <Box
        position="absolute"
        left={3}
        top="50%"
        transform="translateY(-50%)"
        color={searchIconColor}
        pointerEvents="none"
        lineHeight={0}
      >
        <Search size={16} aria-hidden />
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
  onImportRecipes?: () => void;
  isInstallable?: boolean;
  onInstall?: () => void;
  onSignOut: () => Promise<void>;
  userDisplayName?: string | null;
  userPhotoUrl?: string | null;
}

function HeaderDesktopActions({
  onAddRecipe,
  onExportRecipes,
  onImportRecipes,
  isInstallable,
  onInstall,
  onSignOut,
  userDisplayName,
  userPhotoUrl,
}: HeaderDesktopActionsProps) {
  return (
    <HStack gap={4}>
      <Button onClick={onAddRecipe} colorPalette="orange" size="md">
        <Plus size={16} aria-hidden />
        Lisää resepti
      </Button>

      <Button
        onClick={onExportRecipes}
        size="md"
        variant="outline"
        colorPalette="gray"
      >
        <FileDown size={16} aria-hidden />
        Vie reseptit
      </Button>

      <Button
        onClick={onImportRecipes}
        size="md"
        variant="outline"
        colorPalette="gray"
      >
        <FileUp size={16} aria-hidden />
        Tuo reseptit
      </Button>

      {isInstallable && (
        <Button
          onClick={onInstall}
          size="md"
          colorPalette="gray"
          variant="outline"
        >
          <Download size={16} aria-hidden />
          Asenna sovellus
        </Button>
      )}

      <ColorModeButton />

      <MenuRoot>
        <MenuTrigger asChild>
          <IconButton
            variant="ghost"
            aria-label="Käyttäjävalikko"
            minW="44px"
            minH="44px"
            borderRadius="full"
          >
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
            Kirjaudu ulos
          </MenuItem>
        </MenuContent>
      </MenuRoot>
    </HStack>
  );
}

interface HeaderMobileDrawerProps {
  onBackToList?: () => void;
  isOpen: boolean;
  onClose: () => void;
  onAddRecipe?: () => void;
  onExportRecipes?: () => void;
  onImportRecipes?: () => void;
  isInstallable?: boolean;
  onInstall?: () => void;
  onSignOut: () => Promise<void>;
  userDisplayName?: string | null;
  userEmail?: string | null;
  userPhotoUrl?: string | null;
}

function HeaderMobileDrawer({
  onBackToList,
  isOpen,
  onClose,
  onAddRecipe,
  onExportRecipes,
  onImportRecipes,
  isInstallable,
  onInstall,
  onSignOut,
  userDisplayName,
  userEmail,
  userPhotoUrl,
}: HeaderMobileDrawerProps) {
  const drawerMutedFg = useColorModeValue('gray.600', 'gray.300');
  const drawerDividerColor = useColorModeValue('gray.200', 'gray.600');
  return (
    <DrawerRoot
      open={isOpen}
      placement="end"
      onOpenChange={e => !e.open && onClose()}
      ids={{ content: MOBILE_MENU_ID }}
    >
      <DrawerContent>
        <DrawerCloseTrigger aria-label="Sulje valikko" />
        <DrawerHeader borderBottomWidth="1px">
          <VStack align="start" gap={2}>
            <DrawerTitle fontSize="lg" fontWeight="bold">
              Valikko
            </DrawerTitle>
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
                <Text fontSize="xs" color={drawerMutedFg}>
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
                onBackToList?.();
                onClose();
              }}
              w="full"
              justifyContent="flex-start"
              size="lg"
              variant="outline"
              colorPalette="gray"
              disabled={!onBackToList}
              aria-current={onBackToList ? undefined : 'page'}
            >
              <BookOpen size={16} aria-hidden />
              Kaikki reseptit
            </Button>

            <Button
              onClick={() => {
                onAddRecipe?.();
                onClose();
              }}
              w="full"
              justifyContent="flex-start"
              size="lg"
              colorPalette="orange"
            >
              <Plus size={16} aria-hidden />
              Lisää uusi resepti
            </Button>

            <Button
              onClick={() => {
                onExportRecipes?.();
                onClose();
              }}
              w="full"
              justifyContent="flex-start"
              size="lg"
              variant="outline"
              colorPalette="gray"
            >
              <FileDown size={16} aria-hidden />
              Vie reseptit
            </Button>

            <Button
              onClick={() => {
                onImportRecipes?.();
                onClose();
              }}
              w="full"
              justifyContent="flex-start"
              size="lg"
              variant="outline"
              colorPalette="gray"
            >
              <FileUp size={16} aria-hidden />
              Tuo reseptit
            </Button>

            {isInstallable && (
              <Button
                onClick={() => {
                  onInstall?.();
                  onClose();
                }}
                w="full"
                justifyContent="flex-start"
                size="lg"
                colorPalette="gray"
                variant="outline"
                mt={4}
              >
                <Download size={16} aria-hidden />
                Asenna sovellus
              </Button>
            )}

            <HStack w="full" justify="space-between" align="center" pt={2}>
              <Text fontSize="sm" color={drawerMutedFg}>
                Ulkoasu
              </Text>
              <ColorModeButton />
            </HStack>

            <Box
              borderTop="1px"
              borderColor={drawerDividerColor}
              w="full"
              pt={4}
              mt={6}
            >
              <Button
                variant="ghost"
                onClick={onSignOut}
                w="full"
                justifyContent="flex-start"
                size="lg"
                colorPalette="red"
              >
                <LogOut size={16} aria-hidden />
                Kirjaudu ulos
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
  onImportRecipes,
  onBackToList,
}: AppHeaderProps) {
  const { user, signOut } = useAuth();
  const bgColor = 'bg.DEFAULT';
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
        as="header"
        bg={bgColor}
        borderBottom="1px"
        borderColor={borderColor}
        position="sticky"
        top={0}
        zIndex={100}
      >
        <Container maxW="6xl" px={{ base: 3, md: 6 }}>
          <Flex align="center" justify="space-between" py={{ base: 3, md: 4 }}>
            <HStack gap={2} minW={0}>
              <chakra.a
                href="/"
                onClick={e => {
                  if (!onBackToList) {
                    e.preventDefault();
                    return;
                  }
                  if (e.metaKey || e.ctrlKey || e.shiftKey) return;
                  e.preventDefault();
                  onBackToList();
                }}
                aria-label="Reseptori – kaikki reseptit"
                display="flex"
                alignItems="center"
                gap={3}
                minH="44px"
                borderRadius="md"
                _focusVisible={{
                  outline: '3px solid #c2410c',
                  outlineOffset: '2px',
                }}
              >
                <Image
                  src="/icons/icon-192x192.png"
                  alt=""
                  boxSize={{ base: '32px', md: '40px' }}
                  borderRadius="full"
                />
                <Heading
                  as="span"
                  size={{ base: 'md', md: 'lg' }}
                  color="#c2410c"
                >
                  Reseptori
                </Heading>
              </chakra.a>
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
                onImportRecipes={onImportRecipes}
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
                aria-label="Avaa valikko"
                aria-haspopup="dialog"
                aria-expanded={isOpen}
                aria-controls={MOBILE_MENU_ID}
                size="md"
                minH="44px"
                minW="44px"
                me={-1}
              >
                <MenuIcon size={iconSize} aria-hidden />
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
        onBackToList={onBackToList}
        isOpen={isOpen}
        onClose={onClose}
        onAddRecipe={onAddRecipe}
        onExportRecipes={onExportRecipes}
        onImportRecipes={onImportRecipes}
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
