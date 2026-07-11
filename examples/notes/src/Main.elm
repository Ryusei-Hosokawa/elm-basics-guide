port module Main exposing (main)

{-| 第14章: Flags と Ports。

  - 起動時: localStorageの中身をJSがflagsで渡す(検証して復元)
  - 入力のたび: portでJSへ送り、JSがlocalStorageに保存する

-}

import Browser
import Html exposing (Html, div, h1, p, text, textarea)
import Html.Attributes exposing (class, placeholder, value)
import Html.Events exposing (onInput)
import Json.Decode as Decode


port saveNote : String -> Cmd msg



-- MODEL


type alias Model =
    { note : String
    }


init : Decode.Value -> ( Model, Cmd Msg )
init flags =
    ( { note =
            flags
                |> Decode.decodeValue Decode.string
                |> Result.withDefault ""
      }
    , Cmd.none
    )



-- UPDATE


type Msg
    = NoteChanged String


update : Msg -> Model -> ( Model, Cmd Msg )
update msg _ =
    case msg of
        NoteChanged newNote ->
            ( { note = newNote }, saveNote newNote )



-- VIEW


view : Model -> Html Msg
view model =
    div [ class "app" ]
        [ h1 [] [ text "消えないメモ" ]
        , p [ class "muted" ]
            [ text "入力するたびlocalStorageへ自動保存。リロードしても残ります。" ]
        , textarea
            [ class "note"
            , value model.note
            , placeholder "ここに書いたことは消えない…"
            , onInput NoteChanged
            ]
            []
        ]



-- MAIN


main : Program Decode.Value Model Msg
main =
    Browser.element
        { init = init
        , update = update
        , view = view
        , subscriptions = \_ -> Sub.none
        }
