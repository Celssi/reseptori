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
  Filter,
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

export default function AppHeader({
  onAddRecipe,
  onSearch,
  searchTerm = '',
  onCategoryFilter,
  selectedCategory = '',
  availableCategories = [],
  isInstallable,
  onInstall,
  showSearch = true,
  onExportRecipes,
}: AppHeaderProps) {
  const { user, signOut } = useAuth();
  const bgColor = useColorModeValue('white', 'gray.800');
  const borderColor = useColorModeValue('gray.200', 'gray.700');
  const { open: isOpen, onOpen, onClose } = useDisclosure();
  const isMobile = useBreakpointValue({ base: true, md: false });
  const iconSize = useBreakpointValue({ base: 24, md: 20 });

  // Fallback categories if none are provided
  const defaultCategories = [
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

  const categoriesToShow =
    availableCategories.length > 0
      ? availableCategories.sort()
      : defaultCategories;

  const renderCategoryOptions = () => (
    <>
      {categoriesToShow.map(category => (
        <option key={category} value={category}>
          {category}
        </option>
      ))}
    </>
  );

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
        <Container maxW="6xl">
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
              <HStack gap={4} flex={1} maxW="2xl" mx={8}>
                <Box position="relative" flex={1}>
                  <Input
                    placeholder="Etsi reseptejä..."
                    value={searchTerm}
                    onChange={e => onSearch?.(e.target.value)}
                    pl={10}
                  />
                  <Box
                    position="absolute"
                    left={3}
                    top="50%"
                    transform="translateY(-50%)"
                    color="gray.400"
                  >
                    <Search size={16} />
                  </Box>
                </Box>
                <Box position="relative" minW="180px">
                  <select
                    value={selectedCategory}
                    onChange={e => onCategoryFilter?.(e.target.value)}
                    style={{
                      width: '100%',
                      height: '2.5rem',
                      paddingLeft: '2.5rem',
                      paddingRight: '3rem',
                      borderRadius: '0.375rem',
                      borderWidth: '1px',
                      borderColor: '#D1D5DB',
                      backgroundColor: 'white',
                      fontSize: '0.875rem',
                      color: selectedCategory ? 'black' : '#9CA3AF',
                      outline: 'none',
                      appearance: 'none',
                      backgroundImage: `url("data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 20 20'%3e%3cpath stroke='%236b7280' stroke-linecap='round' stroke-linejoin='round' stroke-width='1.5' d='m6 8 4 4 4-4'/%3e%3c/svg%3e")`,
                      backgroundPosition: 'right 0.5rem center',
                      backgroundRepeat: 'no-repeat',
                      backgroundSize: '1.5em 1.5em',
                    }}
                    onFocus={e => {
                      e.target.style.borderColor = '#60A5FA';
                      e.target.style.boxShadow = '0 0 0 1px #60A5FA';
                    }}
                    onBlur={e => {
                      e.target.style.borderColor = '#D1D5DB';
                      e.target.style.boxShadow = 'none';
                    }}
                  >
                    <option value="" style={{ color: '#9CA3AF' }}>
                      Kaikki kategoriat
                    </option>
                    {renderCategoryOptions()}
                  </select>
                  <Box
                    position="absolute"
                    left={3}
                    top="50%"
                    transform="translateY(-50%)"
                    color="gray.400"
                    pointerEvents="none"
                  >
                    <Filter size={16} />
                  </Box>
                </Box>
              </HStack>
            )}

            {!isMobile && (
              <HStack gap={4}>
                <Button onClick={onAddRecipe} colorPalette="orange" size="sm">
                  <Plus size={16} />
                  Lisää Resepti
                </Button>

                <Button onClick={onExportRecipes} size="sm" variant="outline">
                  <FileDown size={16} />
                  Vie Reseptit
                </Button>

                {isInstallable && (
                  <Button
                    onClick={onInstall}
                    size="sm"
                    colorPalette="blue"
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
                        name={user?.displayName || ''}
                        src={user?.photoURL || ''}
                      />
                    </IconButton>
                  </MenuTrigger>
                  <MenuContent>
                    <MenuItem value="user-info" fontSize="sm">
                      {user?.displayName || user?.email}
                    </MenuItem>
                    <MenuItem
                      value="sign-out"
                      onClick={handleSignOut}
                      fontSize="sm"
                    >
                      <LogOut size={16} />
                      Kirjaudu Ulos
                    </MenuItem>
                  </MenuContent>
                </MenuRoot>
              </HStack>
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
            <VStack gap={3} pb={3}>
              <Box position="relative" w="full">
                <Input
                  placeholder="Etsi reseptejä..."
                  value={searchTerm}
                  onChange={e => onSearch?.(e.target.value)}
                  pl={10}
                />
                <Box
                  position="absolute"
                  left={3}
                  top="50%"
                  transform="translateY(-50%)"
                  color="gray.400"
                >
                  <Search size={16} />
                </Box>
              </Box>
              <Box position="relative" w="full">
                <select
                  value={selectedCategory}
                  onChange={e => onCategoryFilter?.(e.target.value)}
                  style={{
                    width: '100%',
                    height: '2.5rem',
                    paddingLeft: '2.5rem',
                    paddingRight: '3rem',
                    borderRadius: '0.375rem',
                    borderWidth: '1px',
                    borderColor: '#D1D5DB',
                    backgroundColor: 'white',
                    fontSize: '0.875rem',
                    color: selectedCategory ? 'black' : '#9CA3AF',
                    outline: 'none',
                    appearance: 'none',
                    backgroundImage: `url("data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 20 20'%3e%3cpath stroke='%236b7280' stroke-linecap='round' stroke-linejoin='round' stroke-width='1.5' d='m6 8 4 4 4-4'/%3e%3c/svg%3e")`,
                    backgroundPosition: 'right 0.5rem center',
                    backgroundRepeat: 'no-repeat',
                    backgroundSize: '1.5em 1.5em',
                  }}
                  onFocus={e => {
                    e.target.style.borderColor = '#60A5FA';
                    e.target.style.boxShadow = '0 0 0 1px #60A5FA';
                  }}
                  onBlur={e => {
                    e.target.style.borderColor = '#D1D5DB';
                    e.target.style.boxShadow = 'none';
                  }}
                >
                  <option value="" style={{ color: '#9CA3AF' }}>
                    Kaikki kategoriat
                  </option>
                  {renderCategoryOptions()}
                </select>
                <Box
                  position="absolute"
                  left={3}
                  top="50%"
                  transform="translateY(-50%)"
                  color="gray.400"
                  pointerEvents="none"
                >
                  <Filter size={16} />
                </Box>
              </Box>
            </VStack>
          )}
        </Container>
      </Box>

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
                  name={user?.displayName || ''}
                  src={user?.photoURL || ''}
                />
                <VStack align="start" gap={0}>
                  <Text fontSize="sm" fontWeight="medium">
                    {user?.displayName || 'Käyttäjä'}
                  </Text>
                  <Text fontSize="xs" color="gray.500">
                    {user?.email}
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
                  colorPalette="blue"
                  variant="outline"
                  mt={4}
                >
                  <Download size={16} />
                  Asenna Sovellus
                </Button>
              )}

              <Box
                borderTop="1px"
                borderColor="gray.200"
                w="full"
                pt={4}
                mt={6}
              >
                <Button
                  variant="ghost"
                  onClick={handleSignOut}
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
    </>
  );
}
